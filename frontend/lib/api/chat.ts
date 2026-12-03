import { API_URL } from "@/lib/config";
import type { PersonaKey } from "@/lib/personas";
import { ApiError, errorMessage, unreachable } from "./client";

export type ChatEventHandler = (event: string, data: Record<string, unknown>) => void;

/**
 * POST /api/v1/chat/stream and parse the Server-Sent Events.
 * (EventSource can't POST or send headers, so this reads the fetch stream directly.)
 */
export async function streamChat({
  persona,
  message,
  history,
  timezone,
  signal,
  onEvent,
}: {
  persona: PersonaKey;
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
  timezone: string;
  signal: AbortSignal;
  onEvent: ChatEventHandler;
}): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1/chat/stream`, {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", "X-Persona": persona, Accept: "text/event-stream" },
      body: JSON.stringify({ message, history, timezone }),
    });
  } catch (err) {
    if (signal.aborted) throw err;
    throw unreachable();
  }
  if (!res.ok || !res.body) throw new ApiError(res.status, await errorMessage(res));

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const dispatch = (frame: string) => {
    let event = "message";
    const data: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) event = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trim());
    }
    if (!data.length) return;
    try {
      onEvent(event, JSON.parse(data.join("\n")));
    } catch {
      /* ignore a malformed frame */
    }
  };

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
    let index: number;
    while ((index = buffer.indexOf("\n\n")) >= 0) {
      dispatch(buffer.slice(0, index));
      buffer = buffer.slice(index + 2);
    }
  }
  if (buffer.trim()) dispatch(buffer);
}
