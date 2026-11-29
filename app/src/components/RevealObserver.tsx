"use client";

import { useEffect } from "react";

/**
 * Fades in any element with `data-reveal` when it scrolls into view.
 * One observer for the whole app; new elements (after navigation) are picked up automatically.
 * CSS only hides [data-reveal] when scripting is on, so content is never stuck invisible.
 */
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.dataset.revealOff = "1";
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.shown = "1";
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const scan = () =>
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });

    // A fast jump (anchor link, End key) can skip over a section without it ever "intersecting".
    // Anything whose top is already above the bottom of the screen must be shown.
    let raf = 0;
    const catchUp = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-shown])").forEach((el) => {
          if (el.getBoundingClientRect().top < window.innerHeight) {
            el.dataset.shown = "1";
            io.unobserve(el);
          }
        });
      });
    };
    window.addEventListener("scroll", catchUp, { passive: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.removeEventListener("scroll", catchUp);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
