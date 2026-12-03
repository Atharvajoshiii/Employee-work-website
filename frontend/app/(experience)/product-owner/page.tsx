import { PersonaView } from "@/components/layout/PersonaView";
import { PERSONAS } from "@/lib/personas";

export const metadata = { title: "Product Owner · Baptist Health" };

export default function ProductOwnerPage() {
  return <PersonaView persona={PERSONAS["product-owner"]} />;
}
