import { Suspense } from "react";
import { OAuthResult } from "@/components/layout/OAuthResult";

export const metadata = { title: "Connection · Baptist Health" };

export default function OAuthCallbackPage() {
  return (
    <Suspense fallback={<p className="mt-16 text-center text-sm text-muted">Finishing connection…</p>}>
      <OAuthResult />
    </Suspense>
  );
}
