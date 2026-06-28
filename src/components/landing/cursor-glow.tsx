"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

/**
 * Resplandor neón que sigue el cursor (solo desktop con motion permitido).
 * Da el toque "panel de control" del sistema de diseño sin ser intrusivo.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(prefers-reduced-motion: no-preference) and (pointer: fine)",
      () => {
        gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0 });
        const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3" });

        const move = (e: PointerEvent) => {
          gsap.to(el, { opacity: 1, duration: 0.3 });
          xTo(e.clientX);
          yTo(e.clientY);
        };
        const leave = () => gsap.to(el, { opacity: 0, duration: 0.3 });

        window.addEventListener("pointermove", move);
        window.addEventListener("pointerout", leave);
        return () => {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerout", leave);
        };
      },
    );
  });

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[1] hidden h-[420px] w-[420px] rounded-full opacity-0 mix-blend-screen md:block"
      style={{
        background:
          "radial-gradient(circle, rgba(159,239,0,.10), rgba(46,230,214,.05) 40%, transparent 70%)",
      }}
    />
  );
}
