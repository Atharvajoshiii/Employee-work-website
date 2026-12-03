/**
 * Browser side of a PinePal voice relay (Azure Voice Live or ElevenLabs Agents). The browser sends microphone audio
 * (PCM16) over a WebSocket to our backend, which talks to the provider with the server-held key and runs tools.
 * Nothing secret is in the browser. The backend may announce the audio rates in `ready` ({input_rate, output_rate}).
 */
import { API_URL } from "@/lib/config";
import type { PersonaKey } from "@/lib/personas";
import { ThinkingCue } from "./thinkingCue";

const READY_TIMEOUT_MS = 20_000;

export type VoiceCard = { event: string; data: Record<string, unknown> };

export type VoiceCallbacks = {
  onPhase: (phase: "listening" | "speaking") => void;
  onUserText: (text: string) => void;
  onAssistantText: (text: string) => void;
  onCards: (cards: VoiceCard[], resolved?: { id: string; status: "approved" | "cancelled" }) => void;
  onWorking: (label: string | null) => void;
  /** A fatal problem: the call can't continue. */
  onError: (message: string) => void;
  onClosed: () => void;
};

export type RelayOptions = {
  /** Backend path segment: /api/v1/voice/<provider>/ws */
  provider: string;
  /** Human name used in error messages. */
  label: string;
  /** Rate of the AudioContext, i.e. of the microphone frames sent (PCM16). */
  sampleRate: number;
};

type ServerMessage = {
  type: string;
  data?: string;
  text?: string;
  label?: string | null;
  message?: string;
  fatal?: boolean;
  input_rate?: number;
  output_rate?: number;
  cards?: VoiceCard[];
  resolved?: { id: string; status: "approved" | "cancelled" } | null;
};

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

function fromBase64(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  const pcm = new Int16Array(bytes.buffer, 0, Math.floor(bytes.length / 2));
  const out = new Float32Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) out[i] = pcm[i] / 32768;
  return out;
}

/** Linear resample of PCM16 frames, only used when the provider wants a different rate than the AudioContext runs at. */
function resamplePcm16(buffer: ArrayBuffer, from: number, to: number): ArrayBuffer {
  const input = new Int16Array(buffer);
  const length = Math.max(1, Math.round((input.length * to) / from));
  const output = new Int16Array(length);
  const ratio = from / to;
  for (let i = 0; i < length; i++) {
    const pos = i * ratio;
    const i0 = Math.floor(pos);
    const i1 = Math.min(i0 + 1, input.length - 1);
    output[i] = input[i0] + (input[i1] - input[i0]) * (pos - i0);
  }
  return output.buffer;
}

function friendlyMicError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : "";
  if (name === "NotAllowedError" || name === "SecurityError") return "Microphone access was blocked. Allow the microphone for this site and try again.";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "No microphone was found. Connect one and try again.";
  return "The microphone couldn’t be started.";
}

export class RelayVoice {
  private ws: WebSocket | null = null;
  private ctx: AudioContext | null = null;
  private mic: MediaStream | null = null;
  private node: AudioWorkletNode | null = null;
  private cue = new ThinkingCue();
  private cb: VoiceCallbacks | null = null;
  private sources = new Set<AudioBufferSourceNode>();
  private nextTime = 0;
  private speaking = false;
  private working = false;
  private ready = false;
  private closed = false;
  private idleTimer: ReturnType<typeof setTimeout> | null = null;
  private inputRate: number;
  private outputRate: number;

  constructor(private readonly options: RelayOptions) {
    this.inputRate = options.sampleRate;
    this.outputRate = options.sampleRate;
  }

  async start(args: { token: string; persona: PersonaKey; tz: string }, cb: VoiceCallbacks): Promise<void> {
    this.cb = cb;
    const { provider, label, sampleRate } = this.options;
    if (typeof WebSocket === "undefined" || typeof AudioWorkletNode === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      throw new Error("This browser doesn’t support real-time voice.");
    }

    try {
      this.mic = await navigator.mediaDevices.getUserMedia({
        audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
    } catch (err) {
      throw new Error(friendlyMicError(err));
    }

    const ctx = new AudioContext({ sampleRate });
    this.ctx = ctx;
    await ctx.resume();
    await ctx.audioWorklet.addModule("/worklets/pcm-capture.js");
    const source = ctx.createMediaStreamSource(this.mic);
    const node = new AudioWorkletNode(ctx, "pcm-capture");
    this.node = node;
    const mute = ctx.createGain(); // keeps the node running without playing the mic back
    mute.gain.value = 0;
    source.connect(node).connect(mute).connect(ctx.destination);
    node.port.onmessage = (event: MessageEvent<ArrayBuffer>) => {
      if (!this.ready || this.ws?.readyState !== WebSocket.OPEN) return;
      const frame = this.inputRate === sampleRate ? event.data : resamplePcm16(event.data, sampleRate, this.inputRate);
      this.ws.send(JSON.stringify({ type: "audio", data: toBase64(frame) }));
    };

    const url =
      `${API_URL.replace(/^http/, "ws")}/api/v1/voice/${provider}/ws` +
      `?token=${encodeURIComponent(args.token)}&persona=${encodeURIComponent(args.persona)}&tz=${encodeURIComponent(args.tz)}`;

    await new Promise<void>((resolve, reject) => {
      const ws = new WebSocket(url);
      this.ws = ws;
      const timeout = setTimeout(() => reject(new Error(`The ${label} voice connection timed out.`)), READY_TIMEOUT_MS);
      const fail = (message: string) => {
        clearTimeout(timeout);
        reject(new Error(message));
      };

      ws.onmessage = (event) => {
        let message: ServerMessage;
        try {
          message = JSON.parse(event.data as string) as ServerMessage;
        } catch {
          return;
        }
        if (message.type === "ready" && !this.ready) {
          if (message.input_rate) this.inputRate = message.input_rate;
          if (message.output_rate) this.outputRate = message.output_rate;
          this.ready = true;
          clearTimeout(timeout);
          ws.send(JSON.stringify({ type: "greet" }));
          resolve();
          return;
        }
        if (message.type === "error" && !this.ready) {
          fail(message.message ?? `${label} voice couldn’t start.`);
          return;
        }
        this.handle(message);
      };
      ws.onerror = () => fail("Couldn’t reach the voice service. Check that the backend is running.");
      ws.onclose = () => {
        if (!this.ready) {
          fail("The voice service refused the connection.");
        } else if (!this.closed) {
          this.stop();
          cb.onClosed();
        }
      };
    }).catch((err) => {
      this.stop();
      throw err;
    });
  }

  private handle(message: ServerMessage) {
    const cb = this.cb;
    if (!cb) return;
    switch (message.type) {
      case "audio":
        if (message.data) this.play(message.data);
        break;
      case "speech_started": // the user talked over PinePal: stop speaking immediately
        this.stopPlayback();
        cb.onPhase("listening");
        break;
      case "user_text":
        if (message.text) cb.onUserText(message.text);
        break;
      case "assistant_text":
        if (message.text) cb.onAssistantText(message.text);
        break;
      case "working":
        this.working = Boolean(message.label);
        cb.onWorking(message.label ?? null);
        if (this.working && !this.speaking) this.cue.start();
        if (!this.working) this.cue.stop();
        break;
      case "cards":
        cb.onCards(message.cards ?? [], message.resolved ?? undefined);
        break;
      case "error":
        if (message.fatal) {
          cb.onError(message.message ?? "The voice session ended.");
          this.stop();
        }
        break;
    }
  }

  private play(base64: string) {
    const ctx = this.ctx;
    if (!ctx || this.closed) return;
    const samples = fromBase64(base64);
    if (!samples.length) return;
    const buffer = ctx.createBuffer(1, samples.length, this.outputRate); // the browser resamples to the context rate
    buffer.copyToChannel(new Float32Array(samples), 0);
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.connect(ctx.destination);
    const startAt = Math.max(ctx.currentTime + 0.02, this.nextTime);
    node.start(startAt);
    this.nextTime = startAt + buffer.duration;
    this.sources.add(node);
    node.onended = () => {
      this.sources.delete(node);
      if (this.sources.size === 0) this.scheduleIdle();
    };

    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (!this.speaking) {
      this.speaking = true;
      this.cue.stop(); // never play the cue over PinePal's voice
      this.cb?.onPhase("speaking");
    }
  }

  /** Playback is considered finished only after a short quiet gap, so chunk boundaries don't flicker the state. */
  private scheduleIdle() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => {
      if (this.sources.size > 0 || !this.speaking) return;
      this.speaking = false;
      this.cb?.onPhase("listening");
      if (this.working) this.cue.start(); // acknowledgement finished, tool still running
    }, 250);
  }

  private stopPlayback() {
    for (const node of this.sources) {
      node.onended = null;
      try {
        node.stop();
      } catch {
        /* already stopped */
      }
    }
    this.sources.clear();
    this.nextTime = 0;
    this.speaking = false;
    if (this.idleTimer) clearTimeout(this.idleTimer);
  }

  stop() {
    if (this.closed) return;
    this.closed = true;
    try {
      this.ws?.send(JSON.stringify({ type: "stop" }));
    } catch {
      /* socket already closed */
    }
    try {
      this.ws?.close();
    } catch {
      /* ignore */
    }
    this.stopPlayback();
    this.cue.close();
    this.node?.disconnect();
    this.mic?.getTracks().forEach((t) => t.stop());
    void this.ctx?.close().catch(() => {});
    this.ws = null;
    this.node = null;
    this.mic = null;
    this.ctx = null;
  }
}
