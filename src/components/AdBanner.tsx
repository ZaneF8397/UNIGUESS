"use client";

import Script from "next/script";

declare global {
  interface Window {
    adsbygoogle?: Record<string, unknown>[];
  }
}

const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
const slotId = process.env.NEXT_PUBLIC_ADSENSE_SLOT_ID;

export default function AdBanner() {
  const isConfigured = Boolean(clientId && slotId);
  const showPlaceholder = process.env.NODE_ENV !== "production" || !isConfigured;

  return (
    <aside
      aria-label="Advertisement"
      className="z-[1000] flex h-[60px] w-full shrink-0 items-center justify-center border-t border-[#e7e2eb] bg-[#f2f0eb] md:h-[90px]"
    >
      {showPlaceholder ? (
        <div className="flex h-[42px] w-[min(94%,728px)] items-center justify-center rounded-xl border border-dashed border-[#d7d1df] text-[10px] font-semibold uppercase tracking-[0.2em] text-[#928da0]">
          Advertisement
        </div>
      ) : (
        <>
          <ins
            className="adsbygoogle block h-full w-full max-w-[970px]"
            style={{ display: "block" }}
            data-ad-client={clientId}
            data-ad-slot={slotId}
            data-ad-format="auto"
            data-full-width-responsive="true"
          />
          <Script
            async
            strategy="afterInteractive"
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${clientId}`}
            onReady={() => {
              window.adsbygoogle = window.adsbygoogle || [];
              window.adsbygoogle.push({});
            }}
          />
        </>
      )}
    </aside>
  );
}
