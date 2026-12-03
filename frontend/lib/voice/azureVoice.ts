/** Azure Voice Live through the PinePal backend relay (PCM16, 24 kHz). See relayVoice.ts. */
import { RelayVoice } from "./relayVoice";

export type { VoiceCard as AzureCard, VoiceCallbacks as AzureCallbacks } from "./relayVoice";

export class AzureVoice extends RelayVoice {
  constructor() {
    super({ provider: "azure", label: "Azure", sampleRate: 24000 });
  }
}
