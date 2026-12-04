"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { messageOf } from "@/lib/api/client";
import { streamChat } from "@/lib/api/chat";
import { useApi } from "@/lib/hooks/useApi";
import type { PendingApproval } from "@/lib/types/responses";
import { AzureVoice } from "@/lib/voice/azureVoice";
import { ElevenLabsVoice } from "@/lib/voice/elevenLabsVoice";

// Which realtime voice engine the call uses. ElevenLabs is the default; set NEXT_PUBLIC_VOICE_PROVIDER=azure for Foundry.
const VOICE_PROVIDER = process.env.NEXT_PUBLIC_VOICE_PROVIDER === "azure" ? "azure" : "elevenlabs";
import { useProfile } from "./ProfileProvider";
import { useToast } from "./ToastProvider";

/** Backend events that render as native cards (same set the voice relay forwards). */
export const CARD_EVENTS = new Set([
  "connection_required",
  "microsoft_connection_required",
  "jira_result",
  "personal_result",
  "microsoft_result",
  "servicenow_result",
  "meeting_briefing",
  "architecture_summary",
  "sprint_plan",
  "sprint_allocations",
  "daily_reflection",
  "tomorrow_priorities",
  "priorities",
  "appointment_pto",
  "handover",
  "approval_required",
  "ui_component", // structured JSON the voice agent sends through show_ui
]);

export type CardEvent = { event: string; data: Record<string, unknown> };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  text: string;
  cards: CardEvent[];
  status?: string;
  streaming?: boolean;
  error?: boolean;
  /** Came from a live voice call. When it carries native cards, the cards are the answer and the spoken text is not shown again. */
  voice?: boolean;
};

export type VoiceState = {
  phase: "idle" | "connecting" | "listening" | "speaking" | "error";
  error?: string;
  /** What PinePal is doing while it waits on a tool, e.g. "Checking ServiceNow". */
  working?: string;
};

type AssistantContextValue = {
  isOpen: boolean;
  setOpen: (open: boolean) => void;
  messages: ChatMessage[];
  busy: boolean;
  ask: (text: string) => Promise<void>;
  stop: () => void;
  clear: () => void;
  push: (message: { text: string; cards?: CardEvent[] }) => void;
  voice: VoiceState;
  startVoice: () => Promise<void>;
  stopVoice: () => Promise<void>;
  /** Approval cards resolved elsewhere (by voice, or in the notifications list) show their final state. */
  approvalStatus: Record<string, "approved" | "cancelled">;
  /** Propose approving/rejecting ServiceNow approvals. Nothing changes until the user confirms the card. */
  proposeServiceNow: (decision: "approved" | "rejected", ids: string[]) => Promise<void>;
  approveAction: (id: string) => Promise<void>;
  cancelAction: (id: string) => Promise<void>;
  /** Confirm several proposals at once ("Approve all"). One failure doesn't stop the rest. */
  approveBatch: (ids: string[]) => Promise<{ approved: number; failed: number }>;
  /** Increments whenever data changed (e.g. an approval went through) so views can refetch. */
  dataVersion: number;
};

const AssistantContext = createContext<AssistantContextValue | null>(null);

export function useAssistant(): AssistantContextValue {
  const ctx = useContext(AssistantContext);
  if (!ctx) throw new Error("useAssistant must be used inside AssistantProvider");
  return ctx;
}

const uid = () => crypto.randomUUID();
const timezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

type VoiceSession = { endSession: () => Promise<void> };

/** Mount with `key={persona}` so switching profile starts a fresh conversation. */
export function AssistantProvider({ children }: { children: ReactNode }) {
  const { persona, refreshNotifications } = useProfile();
  const api = useApi();
  const toast = useToast();

  const [isOpen, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [busy, setBusy] = useState(false);
  const [voice, setVoice] = useState<VoiceState>({ phase: "idle" });
  const [dataVersion, setDataVersion] = useState(0);
  const [approvalStatus, setApprovalStatus] = useState<Record<string, "approved" | "cancelled">>({});

  const messagesRef = useRef<ChatMessage[]>([]);
  const abortRef = useRef<AbortController | null>(null);
  const voiceRef = useRef<VoiceSession | null>(null);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // ── chat ───────────────────────────────────────────────────────────
  const ask = useCallback(
    async (text: string) => {
      const question = text.trim();
      if (!question || abortRef.current) return;
      setOpen(true);

      const history = messagesRef.current
        .filter((m) => m.text.trim())
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.text }));
      const botId = uid();
      setMessages((ms) => [
        ...ms,
        { id: uid(), role: "user", text: question, cards: [] },
        { id: botId, role: "assistant", text: "", cards: [], streaming: true, status: "Understanding your request" },
      ]);
      const patch = (fn: (m: ChatMessage) => ChatMessage) => setMessages((ms) => ms.map((m) => (m.id === botId ? fn(m) : m)));

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setBusy(true);
      try {
        await streamChat({
          persona,
          message: question,
          history,
          timezone: timezone(),
          signal: ctrl.signal,
          onEvent: (event, data) => {
            if (event === "status") patch((m) => ({ ...m, status: String(data.label ?? "") }));
            else if (event === "text_delta") patch((m) => ({ ...m, text: m.text + String(data.text ?? "") }));
            else if (event === "error") patch((m) => ({ ...m, text: String(data.message ?? "Something went wrong."), error: true }));
            else if (CARD_EVENTS.has(event)) {
              patch((m) => ({ ...m, cards: [...m.cards, { event, data }] }));
              if (event === "approval_required") refreshNotifications();
            }
          },
        });
      } catch (err) {
        patch((m) => ({
          ...m,
          text: ctrl.signal.aborted ? m.text || "Stopped." : messageOf(err),
          error: !ctrl.signal.aborted,
        }));
      } finally {
        patch((m) => ({ ...m, streaming: false, status: undefined }));
        abortRef.current = null;
        setBusy(false);
      }
    },
    [persona, refreshNotifications],
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);
  const clear = useCallback(() => setMessages([]), []);

  const push = useCallback(({ text, cards = [] }: { text: string; cards?: CardEvent[] }) => {
    setMessages((ms) => [...ms, { id: uid(), role: "assistant", text, cards }]);
  }, []);

  // ── approvals ──────────────────────────────────────────────────────
  const approveAction = useCallback(
    async (id: string) => {
      await api.post(`/api/v1/actions/${id}/approve`);
      setApprovalStatus((s) => ({ ...s, [id]: "approved" }));
      refreshNotifications();
      setDataVersion((v) => v + 1);
    },
    [api, refreshNotifications],
  );

  const cancelAction = useCallback(
    async (id: string) => {
      await api.del(`/api/v1/actions/${id}`);
      setApprovalStatus((s) => ({ ...s, [id]: "cancelled" }));
      refreshNotifications();
    },
    [api, refreshNotifications],
  );

  const approveBatch = useCallback(
    async (ids: string[]) => {
      const res = await api.post<{ approved: number; failed: number }>("/api/v1/actions/approve-batch", { ids });
      refreshNotifications();
      setDataVersion((v) => v + 1);
      return res;
    },
    [api, refreshNotifications],
  );

  const proposeServiceNow = useCallback(
    async (decision: "approved" | "rejected", ids: string[]) => {
      try {
        const proposal = await api.post<PendingApproval>("/api/v1/servicenow/approvals/decision", { decision, approval_ids: ids });
        push({
          text: "I’ve prepared this change. Review it and confirm to apply it in ServiceNow.",
          cards: [{ event: "approval_required", data: proposal as unknown as Record<string, unknown> }],
        });
        setOpen(true);
        refreshNotifications();
      } catch (err) {
        toast.show(messageOf(err));
      }
    },
    [api, push, refreshNotifications, toast],
  );

  // ── voice ──────────────────────────────────────────────────────────
  const stopVoice = useCallback(async () => {
    const session = voiceRef.current;
    voiceRef.current = null;
    setVoice({ phase: "idle" });
    try {
      await session?.endSession();
    } catch {
      /* already closed */
    }
  }, []);

  /** Attach result cards to the latest assistant message (or start one). */
  const attachCards = useCallback(
    (cards: CardEvent[]) => {
      if (!cards.length) return;
      setMessages((ms) => {
        const last = ms[ms.length - 1];
        if (last?.role === "assistant") return [...ms.slice(0, -1), { ...last, voice: true, cards: [...last.cards, ...cards] }];
        return [...ms, { id: uid(), role: "assistant", text: "", cards, voice: true }];
      });
      if (cards.some((c) => c.event === "approval_required")) refreshNotifications();
    },
    [refreshNotifications],
  );

  // Realtime voice (ElevenLabs Agents or Azure Voice Live): audio goes over a WebSocket to our backend, which relays
  // to the provider and runs the tools.
  const startRealtimeVoice = useCallback(async () => {
    const session = await api.post<{ voice_token: string }>(`/api/v1/voice/${VOICE_PROVIDER}/session`);
    const engine = VOICE_PROVIDER === "azure" ? new AzureVoice() : new ElevenLabsVoice();
    await engine.start(
      { token: session.voice_token, persona, tz: timezone() },
      {
        onPhase: (phase) => setVoice((v) => ({ phase, working: v.working })),
        onWorking: (label) =>
          setVoice((v) => (v.phase === "idle" || v.phase === "error" ? v : { ...v, working: label ?? undefined })),
        onUserText: (text) => setMessages((ms) => [...ms, { id: uid(), role: "user", text, cards: [] }]),
        onAssistantText: (text) =>
          setMessages((ms) => {
            const last = ms[ms.length - 1];
            // The tool's cards can land before the spoken text; keep them as one reply instead of two.
            if (last?.role === "assistant" && last.voice && last.cards.length && !last.text) {
              return [...ms.slice(0, -1), { ...last, text }];
            }
            return [...ms, { id: uid(), role: "assistant", text, cards: [], voice: true }];
          }),
        onCards: (cards, resolved) => {
          attachCards(cards);
          if (resolved) {
            setApprovalStatus((s) => ({ ...s, [resolved.id]: resolved.status }));
            refreshNotifications();
            if (resolved.status === "approved") setDataVersion((v) => v + 1);
          }
        },
        onError: (message) => setVoice({ phase: "error", error: message }),
        onClosed: () => {
          voiceRef.current = null;
          setVoice((v) => (v.phase === "error" ? v : { phase: "idle" }));
        },
      },
    );
    voiceRef.current = { endSession: async () => engine.stop() };
    setVoice({ phase: "listening" });
  }, [api, attachCards, persona, refreshNotifications]);

  const startVoice = useCallback(async () => {
    if (voiceRef.current || voice.phase === "connecting") return;
    setOpen(true);
    setVoice({ phase: "connecting" });
    try {
      await startRealtimeVoice();
    } catch (err) {
      const message = messageOf(err);
      setVoice({ phase: "error", error: message });
      toast.show(message);
    }
  }, [startRealtimeVoice, toast, voice.phase]);

  // Leaving the page (or switching profile, which remounts this provider) ends the call.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      void voiceRef.current?.endSession().catch(() => {});
    },
    [],
  );

  const value = useMemo<AssistantContextValue>(
    () => ({
      isOpen, setOpen, messages, busy, ask, stop, clear, push, voice, startVoice, stopVoice,
      approvalStatus,
      proposeServiceNow, approveAction, cancelAction, approveBatch, dataVersion,
    }),
    [
      isOpen, messages, busy, ask, stop, clear, push, voice, startVoice, stopVoice, approvalStatus,
      proposeServiceNow, approveAction, cancelAction, approveBatch, dataVersion,
    ],
  );

  return <AssistantContext.Provider value={value}>{children}</AssistantContext.Provider>;
}
