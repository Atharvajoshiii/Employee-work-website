"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { apiRequest } from "@/lib/api/client";
import { PERSONAS, personaKeyFromPath, type Persona, type PersonaKey } from "@/lib/personas";
import type { NotificationData } from "@/lib/types/api";

const STORAGE_KEY = "pinepal.persona";

type ProfileContextValue = {
  persona: PersonaKey;
  profile: Persona;
  notifications: NotificationData[];
  refreshNotifications: () => void;
};

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}

/**
 * The selected profile replaces sign-in. Persona routes decide it; other routes
 * (voice flows, OAuth return) follow the last profile that was selected.
 */
// The last selected profile lives in localStorage; read it as an external store so there is no setState-in-effect.
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readStored(): PersonaKey {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && saved in PERSONAS ? (saved as PersonaKey) : "developer";
  } catch {
    return "developer";
  }
}

function writeStored(key: PersonaKey) {
  try {
    if (localStorage.getItem(STORAGE_KEY) === key) return;
    localStorage.setItem(STORAGE_KEY, key);
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l());
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const routePersona = personaKeyFromPath(usePathname());
  const stored = useSyncExternalStore(subscribe, readStored, () => "developer" as PersonaKey);
  const [notifications, setNotifications] = useState<{ persona: PersonaKey; items: NotificationData[] } | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (routePersona) writeStored(routePersona);
  }, [routePersona]);

  const persona = routePersona ?? stored;

  // Pending approvals double as notifications; poll so the bell stays current.
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      apiRequest<NotificationData[]>("/api/v1/notifications", { persona })
        .then((items) => !cancelled && setNotifications({ persona, items }))
        .catch(() => !cancelled && setNotifications({ persona, items: [] }));
    load();
    const timer = setInterval(load, 30_000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [persona, nonce]);

  const refreshNotifications = useCallback(() => setNonce((n) => n + 1), []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      persona,
      profile: PERSONAS[persona],
      notifications: notifications?.persona === persona ? notifications.items : [],
      refreshNotifications,
    }),
    [persona, notifications, refreshNotifications],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
