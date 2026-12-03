/** ElevenLabs Agents through the PinePal backend relay (PCM16, 16 kHz by default). See relayVoice.ts. */
import { RelayVoice } from "./relayVoice";

export class ElevenLabsVoice extends RelayVoice {
  constructor() {
    super({ provider: "elevenlabs", label: "ElevenLabs", sampleRate: 16000 });
  }
}
