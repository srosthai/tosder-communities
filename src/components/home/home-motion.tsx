"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.config({ ignoreMobileResize: true });

export function HomeMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);

        const batchReveal = (
          elements: Element[],
          from: gsap.TweenVars,
          to: gsap.TweenVars,
          stagger = 0.06,
        ) => {
          if (elements.length === 0) return;
          gsap.set(elements, from);
          ScrollTrigger.batch(elements, {
            start: "top 88%",
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                ...to,
                stagger,
                overwrite: true,
                clearProps: "opacity,transform",
              }),
          });
        };

        const headings = q("[data-scroll-heading]");
        const headingItems = headings.flatMap((heading) => {
          const items = heading.querySelectorAll("p, h2, a");
          return items.length > 0 ? [...items] : [heading];
        });
        batchReveal(
          headingItems,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.58, ease: "power3.out" },
          0.07,
        );

        const bentoCards = q("[data-destination-bento] > *");
        batchReveal(
          bentoCards,
          { opacity: 0, y: 26, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out" },
        );

        const revealItems = q("[data-reveal]");
        batchReveal(
          revealItems,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 0.58, ease: "power3.out" },
          0.055,
        );

        const driftImages = q("[data-image-drift]");
        driftImages.forEach((image) => {
          gsap.fromTo(
            image,
            { yPercent: -4, scale: 1.1 },
            {
              yPercent: 4,
              scale: 1.1,
              ease: "none",
              scrollTrigger: {
                trigger: image.closest("a") ?? image,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.7,
              },
            },
          );
        });

        const cta = root.querySelector<HTMLElement>("[data-cta]");
        if (cta) {
          const ctaLines = cta.querySelectorAll("[data-cta-line]");
          const ctaPhoto = cta.querySelector<HTMLElement>("[data-cta-photo]");
          const ctaActions = cta.querySelector<HTMLElement>("[data-cta-actions]");

          if (ctaLines.length > 0) {
            gsap.set(ctaLines, { opacity: 0, y: 28 });
          }
          if (ctaPhoto) gsap.set(ctaPhoto, { opacity: 0 });
          if (ctaActions) gsap.set(ctaActions, { opacity: 0, y: 14 });

          ScrollTrigger.create({
            trigger: cta,
            start: "top 82%",
            once: true,
            onEnter: () => {
              const ctaTimeline = gsap.timeline();

              if (ctaLines.length > 0) {
                ctaTimeline.to(ctaLines, {
                  y: 0,
                  opacity: 1,
                  duration: 0.65,
                  stagger: 0.08,
                  ease: "power3.out",
                  clearProps: "transform,opacity",
                });
              }
              if (ctaPhoto) {
                ctaTimeline.to(
                  ctaPhoto,
                  {
                    opacity: 1,
                    duration: 0.7,
                    ease: "power2.out",
                    clearProps: "opacity",
                  },
                  0.1,
                );
              }
              if (ctaActions) {
                ctaTimeline.to(
                  ctaActions,
                  {
                    y: 0,
                    opacity: 1,
                    duration: 0.45,
                    ease: "power3.out",
                    clearProps: "transform,opacity",
                  },
                  "-=0.3",
                );
              }
            },
          });

          if (ctaPhoto) {
            gsap.fromTo(
              ctaPhoto,
              { yPercent: -4 },
              {
                yPercent: 4,
                ease: "none",
                scrollTrigger: {
                  trigger: cta,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.6,
                },
              },
            );
          }
        }

        const refresh = () => {
          if (root.isConnected) ScrollTrigger.refresh();
        };
        const onLoad = () => refresh();

        if (document.fonts?.ready) {
          document.fonts.ready.then(refresh).catch(() => {});
        }
        window.addEventListener("load", onLoad);

        return () => {
          window.removeEventListener("load", onLoad);
        };
      });

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} data-home-motion>
      {children}
    </div>
  );
}
