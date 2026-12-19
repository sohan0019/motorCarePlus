export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="rounded-[24px] border border-[#CFCFCF] bg-white px-6 py-12 text-center text-[16px] font-medium text-[#7A7A7A]">
      {label}
    </div>
  );
}
