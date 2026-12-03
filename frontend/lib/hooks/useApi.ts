"use client";

import { useEffect, useMemo, useState } from "react";
import { useProfile } from "@/components/providers/ProfileProvider";
import { apiRequest, messageOf } from "@/lib/api/client";

/** Backend calls bound to the selected profile. Stable until the profile changes. */
export function useApi() {
  const { persona } = useProfile();
  return useMemo(
    () => ({
      get: <T>(path: string, signal?: AbortSignal) => apiRequest<T>(path, { persona, signal }),
      post: <T>(path: string, body?: unknown) => apiRequest<T>(path, { persona, method: "POST", body: body ?? {} }),
      del: (path: string) => apiRequest<void>(path, { persona, method: "DELETE" }),
    }),
    [persona],
  );
}

type RemoteState<T> = { key: string; data?: T; error?: string } | null;

/**
 * GET a path from the backend. Pass null to stay idle, and change `version` to refetch.
 * The previous data stays visible while a refetch is in flight.
 */
export function useRemote<T>(path: string | null, version = 0) {
  const { persona } = useProfile();
  const api = useApi();
  const [state, setState] = useState<RemoteState<T>>(null);
  const key = path ? `${persona}|${path}|${version}` : null;

  useEffect(() => {
    if (!path || !key) return;
    const ctrl = new AbortController();
    api
      .get<T>(path, ctrl.signal)
      .then((data) => setState({ key, data }))
      .catch((err) => {
        if (!ctrl.signal.aborted) setState({ key, error: messageOf(err) });
      });
    return () => ctrl.abort();
  }, [api, path, key]);

  return {
    data: state?.data,
    error: state && state.key === key ? state.error : undefined,
    loading: key !== null && state?.key !== key,
  };
}
