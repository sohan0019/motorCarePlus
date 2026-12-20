import type { ReactNode } from "react";
import { Manrope } from "next/font/google";
import "./globals.css";
import "@/styles/customer-enhancements.css";
import { ToastProvider } from "@/components/feedback/toast-provider";

const manrope = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={manrope.variable}>
      <body suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
