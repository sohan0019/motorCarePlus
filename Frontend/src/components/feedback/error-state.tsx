"use client";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="rounded-[24px] border border-[#E7B9B9] bg-white px-6 py-10 text-center">
      <p className="m-0 text-[16px] font-medium text-[#B42318]">{message}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-4 rounded-full border border-[#2B3FBF] bg-white px-5 py-2 text-[15px] font-medium text-[#1B2BB8] hover:bg-[#F3F5FF]">
          Try again
        </button>
      ) : null}
    </div>
  );
}
