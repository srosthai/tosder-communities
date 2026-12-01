import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Kantumruy_Pro, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { AppProviders } from "@/components/providers";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemedClerkProvider } from "@/components/auth/themed-clerk-provider";
import { ScrollToTop } from "@/components/shared/scroll-to-top";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const kantumruyPro = Kantumruy_Pro({
  variable: "--font-kantumruy",
  subsets: ["khmer", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "TosDer — Cambodia is made to be explored.",
    template: "%s · TosDer",
  },
  description:
    "Real places. Real people. Endless adventures. Discover Cambodia through community-built travel templates, then make a route your own.",
  applicationName: "TosDer",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  keywords: [
    "Cambodia travel",
    "Cambodia itinerary",
    "travel templates",
    "Angkor Wat",
    "Koh Rong",
    "Kampot",
    "Phnom Penh",
  ],
  openGraph: {
    title: "TosDer — Cambodia is made to be explored.",
    description:
      "Explore real Cambodia travel routes, make them yours, and share the trips you know.",
    type: "website",
    locale: "en_US",
    siteName: "TosDer",
  },
  twitter: {
    card: "summary_large_image",
    title: "TosDer — Cambodia is made to be explored.",
    description:
      "Explore real Cambodia travel routes, make them yours, and share the trips you know.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#101A15" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} ${kantumruyPro.variable}`}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          themes={["light", "dark"]}
          disableTransitionOnChange
          storageKey="tosder-theme"
        >
          <ThemedClerkProvider>
            <AppProviders>{children}</AppProviders>
            <ScrollToTop />
          </ThemedClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
