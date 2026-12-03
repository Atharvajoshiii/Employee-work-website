"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useProfile } from "@/components/providers/ProfileProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";

const NAMES: Record<string, string> = { jira: "Jira", microsoft: "Microsoft (Outlook / Teams)" };

/** Where the backend sends the browser after an OAuth round trip: /oauth/callback?service=&status=&message= */
export function OAuthResult() {
  const params = useSearchParams();
  const { persona } = useProfile();
  const ok = params.get("status") === "connected";
  const service = NAMES[params.get("service") ?? ""] ?? "The app";
  const message = params.get("message");

  return (
    <Card className="mx-auto mt-16 max-w-md text-center">
      <span className={`mx-auto grid size-12 place-items-center rounded-full ${ok ? "bg-pulse/15 text-pulse" : "bg-coral/15 text-coral"}`}>
        <Icon name={ok ? "check-circle" : "alert"} size={24} />
      </span>
      <h1 className="mt-4 font-display text-xl font-semibold">{ok ? `${service} is connected` : `${service} couldn’t be connected`}</h1>
      <p className="mt-2 text-sm text-muted">
        {ok ? "PinePal can now use it for this profile. Changes still wait for your confirmation." : message ?? "The connection didn’t complete. You can try again from the profile menu."}
      </p>
      <Link href={`/${persona}`} className="mt-5 inline-block">
        <Button variant="primary">Back to my workspace</Button>
      </Link>
    </Card>
  );
}
