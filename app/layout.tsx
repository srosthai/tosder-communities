import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Gloock, Hanken_Grotesk, Kantumruy_Pro } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers";

const hanken = Hanken_Grotesk({
  variable: "--font-hanken",
  subsets: ["latin"],
  display: "swap",
});

const gloock = Gloock({
  variable: "--font-gloock",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const kantumruy = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["khmer", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TosDer — Real Cambodia travel templates",
    template: "%s · TosDer",
  },
  description:
    "Ready-to-use Cambodia itineraries shared by real travelers. Compare routes, budgets, and day-by-day plans, then make one your own.",
  applicationName: "TosDer",
  keywords: [
    "Cambodia travel",
    "Cambodia itinerary",
    "travel templates",
    "Siem Reap",
    "Koh Rong",
    "Kampot",
  ],
  openGraph: {
    title: "TosDer — Real Cambodia travel templates",
    description:
      "Ready-to-use Cambodia itineraries shared by real travelers. Costs, stops, and the small details that make a trip work.",
    type: "website",
    locale: "en_US",
    siteName: "TosDer",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${hanken.variable} ${gloock.variable} ${kantumruy.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
