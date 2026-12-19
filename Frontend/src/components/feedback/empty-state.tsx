import Link from "next/link";

type Props = { title: string; message?: string; action?: { href: string; label: string } };

export function EmptyState({ title, message, action }: Props) {
  return (
    <div className="rounded-[24px] border border-[#CFCFCF] bg-white px-6 py-12 text-center">
      <h2 className="m-0 text-[22px] font-semibold text-black">{title}</h2>
      {message ? <p className="mx-auto mb-0 mt-2 max-w-[420px] text-[16px] text-[#7A7A7A]">{message}</p> : null}
      {action ? (
        <Link href={action.href} className="mt-6 inline-flex items-center justify-center rounded-[16px] border border-[#B8622E] bg-[#C8703A] px-6 py-3 text-[17px] font-medium text-black hover:bg-[#B8622E]">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
