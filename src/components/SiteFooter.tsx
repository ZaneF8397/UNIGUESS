import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-[#e7e2eb] py-5 text-xs text-[#858193]">
      <span>© Uniguess</span>
      <Link className="transition hover:text-[#49465b]" href="/about">About</Link>
      <Link className="transition hover:text-[#49465b]" href="/privacy">Privacy</Link>
      <Link className="transition hover:text-[#49465b]" href="/contact">Contact</Link>
      <span>Built for curious campus explorers.</span>
    </footer>
  );
}
