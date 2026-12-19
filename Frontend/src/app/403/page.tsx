import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";

const display = Fraunces({ subsets: ["latin"], display: "swap" });

export const metadata: Metadata = { title: "403 · No permission · MotorCare+" };

export default function ForbiddenPage() {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-[calc(100vh-74px)] justify-items-center bg-[#EDEDED] px-4 pt-[clamp(48px,11vh,120px)] text-center">
        <div className="h-fit">
          <p aria-hidden="true" className="m-0 text-[clamp(110px,22vw,190px)] font-extralight leading-none text-[#A62319]">403</p>
          <h1 className={`${display.className} m-0 mt-2 text-[clamp(28px,4.5vw,40px)] font-bold text-black`}>You do not have permission</h1>
          <p className="mx-auto mb-0 mt-2 max-w-[640px] text-[clamp(16px,2vw,20px)] text-[#555]">This page is only for administrators, or it belongs to another account.</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="inline-flex items-center justify-center rounded-[16px] border border-[#B8622E] bg-[#C8703A] px-7 py-3.5 text-[19px] font-medium text-black hover:bg-[#B8622E]">Go to home</Link>
            <Link href="/login" className="inline-flex items-center justify-center rounded-[16px] border border-[#2B3FBF] bg-white px-6 py-3.5 text-[19px] text-[#1B2BB8] hover:bg-[#F3F5FF]">Log in with another account</Link>
          </div>
        </div>
      </main>
    </>
  );
}
