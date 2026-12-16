"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type ToastContextValue = { toast: (message: string) => void };
const ToastContext = createContext<ToastContextValue>({ toast: () => undefined });

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState("");
  const toast = useCallback((value: string) => {
    setMessage(value);
    window.setTimeout(() => setMessage(""), 3200);
  }, []);
  return <ToastContext.Provider value={{ toast }}>{children}{message ? <div className="toast" role="status">{message}</div> : null}</ToastContext.Provider>;
}

export function useToast() { return useContext(ToastContext); }
