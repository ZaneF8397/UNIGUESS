import Link from "next/link";
import { ArrowLeft, MapPinned } from "lucide-react";

export default function CampusNotFound() {
  return (
    <main className="flex min-h-dvh flex-1 items-center justify-center bg-[#f7f5ef] px-5 text-[#49465b]">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e6f0e9] text-[#718c78]">
          <MapPinned size={24} />
        </div>
        <p className="eyebrow mt-6">Off the map</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Campus not found</h1>
        <p className="mt-3 text-sm leading-6 text-[#777487]">We don&apos;t have a puzzle for this campus yet. Head back and pick one of the campuses currently available.</p>
        <Link className="primary-button mt-7" href="/"><ArrowLeft size={15} /> Explore campuses</Link>
      </div>
    </main>
  );
}
