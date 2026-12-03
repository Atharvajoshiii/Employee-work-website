"use client";

import { useCallback } from "react";
import { messageOf } from "@/lib/api/client";
import { useToast } from "@/components/providers/ToastProvider";
import { useApi } from "./useApi";

export type ConnectableService = "jira" | "outlook" | "teams";

/** Start the OAuth flow for an app: the backend returns the provider URL and the browser follows it. */
export function useConnect() {
  const api = useApi();
  const toast = useToast();

  const connect = useCallback(
    async (service: ConnectableService) => {
      try {
        const { url } = await api.post<{ url: string }>(service === "jira" ? "/api/v1/jira/connect-url" : `/api/v1/microsoft/connect-url?service=${service}`);
        window.location.assign(url);
      } catch (err) {
        toast.show(messageOf(err));
      }
    },
    [api, toast],
  );

  const disconnect = useCallback(
    async (service: ConnectableService) => {
      try {
        await api.del(`/api/v1/integrations/${service}`);
        toast.show(`Disconnected ${service === "jira" ? "Jira" : service === "teams" ? "Teams" : "Outlook"}.`);
      } catch (err) {
        toast.show(messageOf(err));
      }
    },
    [api, toast],
  );

  return { connect, disconnect };
}
