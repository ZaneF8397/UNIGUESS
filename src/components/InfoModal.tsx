"use client";

import Link from "next/link";
import { X } from "lucide-react";

export default function InfoModal({ onClose }: { onClose: () => void }) {
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="info-title"
        aria-modal="true"
        className="modal-card"
        role="dialog"
      >
        <button aria-label="Close information" className="icon-button absolute right-4 top-4" onClick={onClose}>
          <X size={19} />
        </button>
        <p className="eyebrow">A little campus curiosity</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[#49465b]" id="info-title">How to play</h2>
        <p className="mt-4 leading-7 text-[#666276]">
          A new campus landmark is picked each day. Find it by guessing
          buildings on the map or searching for them by name.
        </p>
        <div className="mt-4 rounded-xl bg-[#f3f1f6] p-4 text-sm leading-6 text-[#5b576c]">
          <p className="font-semibold text-[#49465b]">You get 3 free map taps per puzzle.</p>
          <p className="mt-1">
            Each tap guesses the building you select. After all 3 taps, you can
            keep guessing by searching and submitting building names; typed
            guesses don&apos;t use map taps.
          </p>
        </div>
        <p className="mt-4 leading-7 text-[#666276]">
          Every guess shows how far that building is from the answer, and your
          closest guesses rise to the top of the list. Warmer colors mean
          you&apos;re closer. Find the exact landmark to solve today&apos;s puzzle.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-2 text-sm text-[#5b576c]">
          <span className="rounded-lg bg-[#f8e5e3] px-3 py-2">🟥 Scorching · under 150 m</span>
          <span className="rounded-lg bg-[#f9e9dc] px-3 py-2">🟧 Hot · under 400 m</span>
          <span className="rounded-lg bg-[#f7f0d7] px-3 py-2">🟨 Warm · under 850 m</span>
          <span className="rounded-lg bg-[#e5eef5] px-3 py-2">🟦 Cool · under 1.4 km</span>
        </div>
        <nav aria-label="Information pages" className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#e7e2eb] pt-4 text-sm text-[#777487]">
          <Link className="hover:text-[#49465b]" href="/about">About</Link>
          <Link className="hover:text-[#49465b]" href="/privacy">Privacy</Link>
          <Link className="hover:text-[#49465b]" href="/contact">Contact</Link>
        </nav>
      </section>
    </div>
  );
}
