"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export function HeroMotion({ children }: { children: ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;
      if (!root) return;

      const q = gsap.utils.selector(root);
      const eyebrow = q("[data-hero-eyebrow]");
      const lines = q("[data-hero-line]");
      const copy = q("[data-hero-copy]");
      const actions = q("[data-hero-actions]");
      const social = q("[data-hero-social]");
      const visual = q("[data-hero-visual]");
      const photos = q("[data-hero-photo]");
      const search = q("[data-hero-search]");

      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const cleanups: Array<() => void> = [];

        const timeline = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        timeline
          .from(eyebrow, { y: 12, opacity: 0, duration: 0.45 }, 0)
          .from(
            lines,
            { y: 36, opacity: 0, duration: 0.72, stagger: 0.07 },
            0.1,
          )
          .from(copy, { y: 16, opacity: 0, duration: 0.45 }, 0.34)
          .from(actions, { y: 14, opacity: 0, duration: 0.42 }, 0.44)
          .from(social, { y: 12, opacity: 0, duration: 0.4 }, 0.54)
          .from(visual, { scale: 0.975, opacity: 0, duration: 0.85 }, 0.08)
          .from(
            photos,
            { scale: 1.035, opacity: 0, duration: 0.58, stagger: 0.07 },
            0.22,
          )
          .from(search, { y: 22, opacity: 0, duration: 0.52 }, 0.62);

        const listen = (
          element: Element | null,
          onEnter: () => void,
          onLeave: () => void,
        ) => {
          if (!element) return;
          element.addEventListener("pointerenter", onEnter);
          element.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            element.removeEventListener("pointerenter", onEnter);
            element.removeEventListener("pointerleave", onLeave);
          });
        };

        photos.forEach((photo) => {
          const element = photo as HTMLElement;
          listen(
            element,
            () =>
              gsap.to(element, {
                scale: 1.035,
                rotation: 0.45,
                duration: 0.45,
                ease: "power2.out",
                overwrite: "auto",
              }),
            () =>
              gsap.to(element, {
                scale: 1,
                rotation: 0,
                duration: 0.45,
                ease: "power2.out",
                overwrite: "auto",
              }),
          );
        });

        const primary = root.querySelector<HTMLElement>("[data-hero-primary]");
        const primaryArrow = root.querySelector<HTMLElement>(
          "[data-hero-primary-arrow]",
        );
        if (primaryArrow) {
          listen(
            primary,
            () =>
              gsap.to(primaryArrow, {
                x: 3,
                y: -3,
                duration: 0.25,
                ease: "power2.out",
                overwrite: "auto",
              }),
            () =>
              gsap.to(primaryArrow, {
                x: 0,
                y: 0,
                duration: 0.25,
                ease: "power2.out",
                overwrite: "auto",
              }),
          );
        }

        return () => {
          cleanups.forEach((cleanup) => cleanup());
          timeline.kill();
        };
      });

      mm.add(
        "(prefers-reduced-motion: no-preference) and (pointer: fine)",
        () => {
          const targets = [
            {
              element: root.querySelector<HTMLElement>(
                "[data-hero-parallax='angkor']",
              ),
              amount: 8,
            },
            {
              element: root.querySelector<HTMLElement>(
                "[data-hero-parallax='palace']",
              ),
              amount: -13,
            },
            {
              element: root.querySelector<HTMLElement>(
                "[data-hero-parallax='beach']",
              ),
              amount: 16,
            },
          ].filter(
            (target): target is { element: HTMLElement; amount: number } =>
              Boolean(target.element),
          );

          if (targets.length === 0) return;

          const setters = targets.map(({ element, amount }) => ({
            amount,
            x: gsap.quickTo(element, "x", {
              duration: 0.8,
              ease: "power3.out",
            }),
            y: gsap.quickTo(element, "y", {
              duration: 0.8,
              ease: "power3.out",
            }),
          }));

          const onMove = (event: PointerEvent) => {
            const rect = root.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            const x = (event.clientX - rect.left) / rect.width - 0.5;
            const y = (event.clientY - rect.top) / rect.height - 0.5;

            setters.forEach((setter) => {
              setter.x(x * setter.amount);
              setter.y(y * setter.amount);
            });
          };

          const onLeave = () => {
            setters.forEach((setter) => {
              setter.x(0);
              setter.y(0);
            });
          };

          root.addEventListener("pointermove", onMove);
          root.addEventListener("pointerleave", onLeave);

          return () => {
            root.removeEventListener("pointermove", onMove);
            root.removeEventListener("pointerleave", onLeave);
          };
        },
      );

      return () => mm.revert();
    },
    { scope },
  );

  return (
    <div ref={scope} data-hero-motion>
      {children}
    </div>
  );
}
