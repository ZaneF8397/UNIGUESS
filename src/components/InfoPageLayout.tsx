import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";

export default function InfoPageLayout({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex min-h-dvh flex-1 flex-col bg-[#f7f5ef] text-[#49465b]">
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-5 sm:px-8">
        <header className="flex h-[76px] items-center border-b border-[#e7e2eb]">
          <Link className="flex items-center gap-2 text-sm font-medium text-[#777487] transition hover:text-[#49465b]" href="/">
            <ArrowLeft size={16} /> Back to Uniguess
          </Link>
        </header>
        <article className="flex-1 py-12 sm:py-16">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          <div className="prose-uniguess mt-8 space-y-6 text-[15px] leading-7 text-slate-300">
            {children}
          </div>
        </article>
        <SiteFooter />
      </div>
    </main>
  );
}
