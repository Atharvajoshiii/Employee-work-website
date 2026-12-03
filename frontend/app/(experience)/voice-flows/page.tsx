import { VoiceFlowScenario } from "@/components/voice/VoiceFlowScenario";

export const metadata = { title: "Voice Flows · Baptist Health" };

export default function VoiceFlowsPage() {
  return (
    <div className="pt-6">
      <VoiceFlowScenario />
    </div>
  );
}
