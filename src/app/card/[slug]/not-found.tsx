import Link from "next/link";

export default function CardNotFound() {
  return (
    <div className="relative z-10 flex min-h-screen items-center justify-center bg-[#252525] px-4">
      <div className="mx-3 max-w-md rounded-[24px] border border-[rgba(216,156,19,0.25)] bg-[#2e2e2e] p-5 text-center text-white sm:p-8">
        <p className="text-sm font-medium tracking-[0.16em] text-[#D89C13]">SANDAI</p>
        <h1 className="type-page-title mt-3">Namecard not found</h1>
        <p className="mt-2 text-sm text-white/80">
          This profile link is invalid or the employee was removed.
        </p>
        <Link href="/employees" className="btn btn-primary mt-6 inline-flex">
          Back to admin
        </Link>
      </div>
    </div>
  );
}
