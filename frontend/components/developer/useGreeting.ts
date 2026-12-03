import { useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

function greeting(): string {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

/** Time-of-day greeting; renders "Hello" on the server so hydration stays consistent. */
export function useGreeting(): string {
  return useSyncExternalStore(noopSubscribe, greeting, () => "Hello");
}
