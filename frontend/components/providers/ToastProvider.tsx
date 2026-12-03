"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

const ToastContext = createContext<{ show: (message: string) => void }>({ show: () => {} });

export const useToast = () => useContext(ToastContext);

/** One short-lived message at a time, announced to screen readers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), 5000);
  }, []);

  const value = useMemo(() => ({ show }), [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        {message && (
          <p className="pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl border border-aqua/40 bg-navy-800 px-4 py-3 text-[13px] text-ink shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <Icon name="info" size={16} className="mt-0.5 text-aqua" />
            {message}
          </p>
        )}
      </div>
    </ToastContext.Provider>
  );
}
