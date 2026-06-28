"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

export function FinalCta() {
  const root = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLAnchorElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".cta-inner", {
          opacity: 0,
          y: 50,
          scale: 0.97,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: root.current, start: "top 80%" },
        });
      });

      // Botón magnético.
      mm.add(
        "(pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = btn.current;
          if (!el) return;
          const move = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            gsap.to(el, {
              x: (e.clientX - (r.left + r.width / 2)) * 0.4,
              y: (e.clientY - (r.top + r.height / 2)) * 0.4,
              duration: 0.4,
              ease: "power2.out",
            });
          };
          const reset = () =>
            gsap.to(el, {
              x: 0,
              y: 0,
              duration: 0.5,
              ease: "elastic.out(1,.4)",
            });
          el.addEventListener("pointermove", move);
          el.addEventListener("pointerleave", reset);
          return () => {
            el.removeEventListener("pointermove", move);
            el.removeEventListener("pointerleave", reset);
          };
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative px-6 py-32">
      <div
        className="cta-inner relative mx-auto max-w-4xl overflow-hidden rounded-[24px] border border-[rgba(159,239,0,.25)] bg-gradient-to-b from-panel to-bg-2 px-8 py-20 text-center"
        style={{ boxShadow: "0 0 80px var(--neon-glow)" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            background:
              "radial-gradient(600px 300px at 50% 0%, rgba(159,239,0,.12), transparent 70%)",
          }}
        />
        <h2 className="relative text-[clamp(2rem,5vw,3.4rem)] font-bold leading-tight tracking-tight text-txt-bright">
          Tu segunda memoria
          <br />
          empieza aquí.
        </h2>
        <p className="relative mx-auto mt-5 max-w-md text-[16px] text-txt-dim">
          Gratis y de código abierto. Pega tu primer enlace y no vuelvas a
          perder nada importante.
        </p>
        <div className="relative mt-10 flex justify-center">
          <Link
            ref={btn}
            href="/app"
            className="inline-flex items-center gap-2 rounded-[12px] bg-neon px-8 py-4 text-[16px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a]"
          >
            Empezar gratis
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
}
