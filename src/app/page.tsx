import Link from "next/link";
import { ArrowRight, Compass, MapPinned } from "lucide-react";
import CampusStreakBadge from "@/components/CampusStreakBadge";
import SiteFooter from "@/components/SiteFooter";
import { campuses } from "@/lib/campuses";

export default function Home() {
  const campusList = Object.values(campuses);

  return (
    <main className="flex min-h-dvh flex-1 flex-col overflow-hidden bg-[#f7f5ef] text-[#49465b]">
      <div className="relative mx-auto flex w-full max-w-4xl flex-1 flex-col px-5 sm:px-8">
        <header className="flex h-[72px] items-center justify-between border-b border-[#e7e2eb]">
          <Link href="/" className="flex items-center gap-2 text-[15px] font-bold tracking-[0.1em]">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e6f0e9] text-[#64836f]">
              <Compass size={18} />
            </span>
            UNIGUESS
          </Link>
          <Link className="text-sm text-[#767286] transition hover:text-[#49465b]" href="/about">How to play</Link>
        </header>

        <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-12 sm:py-16">
          <div className="text-center">
            <p className="eyebrow">A daily campus guessing game</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-6xl">
              Know your <span className="text-[#7c9a83]">campus?</span>
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-base leading-7 text-[#777487]">
              Find a hidden campus landmark using the map and distance clues.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {campusList.map((campus) => (
              <Link
                key={campus.id}
                href={`/${campus.id}`}
                className="group rounded-3xl border border-[#e6e1eb] bg-[#fffdfa] p-6 shadow-[0_12px_36px_rgba(70,62,88,0.06)] transition hover:-translate-y-0.5 hover:border-[#c9d8ca]"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#e6f0e9] text-[#64836f]">
                    <MapPinned size={21} />
                  </span>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="rounded-full bg-[#f0edf7] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#77718f]">{campus.shortName}</span>
                    <CampusStreakBadge campusId={campus.id} />
                  </div>
                </div>
                <div className="mt-6">
                  <h2 className="text-lg font-semibold leading-snug tracking-tight">{campus.name}</h2>
                  <p className="mt-1 text-sm text-[#777487]">{campus.landmarks.length} campus landmarks</p>
                </div>
                <span className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#6e8d77] transition group-hover:gap-3">
                  Play <ArrowRight size={16} />
                </span>
              </Link>
            ))}
          </div>
          <p className="mt-6 text-center text-sm text-[#858193]">
            Want your campus here?{" "}
            <Link
              className="text-[#6e8d77] underline decoration-[#c9d8ca] underline-offset-4 hover:text-[#4f7059]"
              href="/contact"
            >
              Request a campus
            </Link>
          </p>
        </section>
        <SiteFooter />
      </div>
    </main>
  );
}
