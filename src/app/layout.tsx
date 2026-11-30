import type { Metadata } from "next";
import type { ReactNode } from "react";
import WelcomeDialog from "@/components/WelcomeDialog";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Uniguess — Find today's campus landmark",
  description:
    "A free daily campus landmark guessing game. Explore the map, follow the clues, and find the hidden building.",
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
