import { PersonaView } from "@/components/layout/PersonaView";
import { PERSONAS } from "@/lib/personas";

export const metadata = { title: "Tech Lead / CTO · Baptist Health" };

export default function TechLeadPage() {
  return <PersonaView persona={PERSONAS["tech-lead"]} />;
}
