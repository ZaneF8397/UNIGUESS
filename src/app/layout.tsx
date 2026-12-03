import type { Metadata } from "next";
import type { ReactNode } from "react";
import WelcomeDialog from "@/components/WelcomeDialog";
import { SITE_URL } from "@/lib/seo";
import "leaflet/dist/leaflet.css";
import "./globals.css";

const homeTitle = "Uniguess — Daily Campus Landmark Guessing Game";
const homeDescription =
  "Play a free daily campus map trivia game featuring NC State, Duke, and UNC-Chapel Hill. Find each day's hidden campus landmark with map guesses, distance clues, and color hints.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: homeTitle,
    template: "%s | Uniguess",
  },
  description: homeDescription,
  alternates: { canonical: SITE_URL },
  openGraph: {
    type: "website",
    siteName: "Uniguess",
    locale: "en_US",
    title: homeTitle,
    description: homeDescription,
    url: SITE_URL,
    images: [
      {
        url: `${SITE_URL}/opengraph-image.png`,
        width: 1200,
        height: 630,
        alt: "Uniguess: a daily campus landmark guessing game for NC State, Duke, and UNC-Chapel Hill",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: [
      {
        url: `${SITE_URL}/opengraph-image.png`,
        alt: "Uniguess: a daily campus landmark guessing game for NC State, Duke, and UNC-Chapel Hill",
      },
    ],
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <WelcomeDialog />
      </body>
    </html>
  );
}
