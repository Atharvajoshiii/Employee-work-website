import { PersonaView } from "@/components/layout/PersonaView";
import { PERSONAS } from "@/lib/personas";

export const metadata = { title: "Developer · Baptist Health" };

export default function DeveloperPage() {
  return <PersonaView persona={PERSONAS.developer} />;
}
