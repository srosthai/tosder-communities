"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/**
 * Renders exactly one footer banner for the selected theme. Both supplied
 * banners are 2172×724; the mobile view uses a contained horizontal scroller
 * so the province labels stay readable until a dedicated portrait asset exists.
 */
export function FooterLandscape() {
  const { theme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const dark = mounted && theme === "dark";
  const src = dark
    ? "/images/footer/cambodia-footer-dark.webp"
    : "/images/footer/cambodia-footer-light.webp";

  return (
    <div className="footer-banner relative isolate bg-forest">
      <style>{`
        .footer-banner::after {
          content: "";
          position: absolute;
          inset-inline: 0;
          top: 0;
          height: 8%;
          pointer-events: none;
          z-index: 2;
          opacity: 0;
          background: linear-gradient(
            to bottom,
            #101a15 0%,
            rgba(16, 26, 21, 0.55) 34%,
            rgba(16, 26, 21, 0) 100%
          );
          transition: opacity 180ms ease;
        }
        .dark .footer-banner::after { opacity: 1; }
        @media (prefers-reduced-motion: reduce) {
          .footer-banner::after { transition: none; }
        }
      `}</style>

      <div
        role="region"
        aria-label="Map of Cambodia with its 25 provinces. Scroll horizontally on small screens."
        tabIndex={0}
        className="overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-lime sm:overflow-visible"
      >
        <div className="w-[190%] min-w-[680px] sm:w-full sm:min-w-0">
          {/*
          Mobile portrait assets are still missing. When supplied, put them at
          /images/footer/cambodia-footer-mobile.webp (light) and
          /images/footer/cambodia-footer-mobile-dark.webp (dark), then add:
          <source media="(max-width: 639px)" srcSet={mobileSrc} />
          as the first child of <picture>. No layout change is needed.
        */}
          {mounted ? (
            <picture>
              <Image
                key={src}
                src={src}
                alt="Cambodia's provinces, from Phnom Penh and Siem Reap to Mondulkiri"
                width={2172}
                height={724}
                sizes="(max-width: 640px) 190vw, 100vw"
                className="block h-auto w-full"
              />
            </picture>
          ) : (
            <div aria-hidden className="aspect-[2172/724] w-full bg-forest" />
          )}
        </div>
      </div>
    </div>
  );
}
