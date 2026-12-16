import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import type { ReactNode } from "react";
import "./globals.css";
import { ToastProvider } from "@/components/feedback/toast-provider";

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><ToastProvider>{children}</ToastProvider></body></html>;
}
