"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

const TITLE_LINES = ["Tu segunda", "memoria para", "internet."];
const TYPED = "~/find $ figma";

export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

        tl.from(".hero-eyebrow", { y: 20, opacity: 0, duration: 0.6 })
          .from(
            ".hero-char",
            { yPercent: 120, opacity: 0, duration: 0.7, stagger: 0.018 },
            "-=0.2",
          )
          .from(".hero-sub", { y: 20, opacity: 0, duration: 0.6 }, "-=0.3")
          .from(
            ".hero-cta",
            { y: 16, opacity: 0, duration: 0.5, stagger: 0.1 },
            "-=0.3",
          )
          .from(
            ".hero-terminal",
            { y: 40, opacity: 0, scale: 0.96, duration: 0.8 },
            "-=0.5",
          );

        // Efecto máquina de escribir en el prompt del terminal.
        const caret = { i: 0 };
        const out = root.current?.querySelector<HTMLElement>(".typed");
        if (out) {
          tl.to(
            caret,
            {
              i: TYPED.length,
              duration: 1.1,
              ease: "none",
              onUpdate: () => {
                out.textContent = TYPED.slice(0, Math.round(caret.i));
              },
            },
            "-=0.3",
          );
        }

        // Parallax del terminal al hacer scroll.
        gsap.to(".hero-terminal", {
          yPercent: 18,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Sin animación: aseguramos visibilidad.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const out = root.current?.querySelector<HTMLElement>(".typed");
        if (out) out.textContent = TYPED;
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative flex min-h-screen items-center overflow-hidden px-6 pt-28"
    >
      {/* Rejilla de fondo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[.5]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(47,63,89,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(47,63,89,.25) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage:
            "radial-gradient(ellipse 80% 60% at 50% 40%, #000 40%, transparent 80%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_.9fr]">
        {/* Columna texto */}
        <div>
          <span className="hero-eyebrow inline-flex items-center gap-2 rounded-full border border-line bg-panel/60 px-3 py-1 font-mono text-[11px] text-txt-dim">
            <span className="h-[6px] w-[6px] rounded-full bg-neon shadow-[0_0_6px_var(--neon)]" />
            open source · self-hostable · gratis
          </span>

          <h1 className="mt-5 text-[clamp(2.6rem,7vw,5rem)] font-bold leading-[1.02] tracking-tight text-txt-bright">
            {TITLE_LINES.map((line) => (
              <span key={line} className="block overflow-hidden">
                {line.split("").map((ch, i) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: caracteres estáticos de un título fijo
                    key={`${line}-${i}`}
                    className="hero-char inline-block whitespace-pre"
                  >
                    {ch === " " ? " " : ch}
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="hero-sub mt-6 max-w-md text-[17px] leading-relaxed text-txt-dim">
            Pega cualquier enlace y ATENEA extrae título, descripción, icono y
            preview. Tú lo categorizas y lo encuentras al instante. Para que
            nunca vuelvas a perder esa herramienta que descubriste hace meses.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/app"
              className="hero-cta inline-flex items-center gap-2 rounded-[10px] bg-neon px-6 py-[14px] text-[15px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a]"
            >
              Empezar gratis
              <svg
                width="16"
                height="16"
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
            <a
              href="https://github.com/TU_USUARIO/atenea"
              className="hero-cta inline-flex items-center gap-2 rounded-[10px] border border-line bg-panel/50 px-6 py-[14px] font-mono text-[14px] text-txt transition-colors hover:border-txt-mute hover:text-txt-bright"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
              </svg>
              Ver en GitHub
            </a>
          </div>
        </div>

        {/* Columna terminal */}
        <div className="hero-terminal rounded-[14px] border border-line bg-gradient-to-b from-panel to-bg-2 p-3 shadow-[0_30px_80px_rgba(0,0,0,.5)]">
          <div className="flex items-center gap-2 px-2 pb-3 pt-1">
            <span className="h-3 w-3 rounded-full bg-rose/70" />
            <span className="h-3 w-3 rounded-full bg-amber/70" />
            <span className="h-3 w-3 rounded-full bg-neon/70" />
            <span className="ml-2 font-mono text-[11px] text-txt-mute">
              atenea — ~/biblioteca
            </span>
          </div>
          <div className="rounded-[10px] border border-line bg-bg/70 p-4 font-mono text-[13px]">
            <div className="text-neon">
              <span className="typed" />
              <span className="ml-px inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-pulse bg-neon" />
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-line bg-panel/60 p-3">
              <span className="grid h-8 w-8 place-items-center rounded-md bg-cyan font-bold text-bg">
                F
              </span>
              <div className="min-w-0">
                <div className="truncate text-[13px] font-semibold text-txt-bright">
                  Figma
                </div>
                <div className="truncate text-[11px] text-cyan">figma.com</div>
              </div>
              <span className="ml-auto flex items-center gap-1 whitespace-nowrap text-[10px] text-neon">
                <span className="h-[6px] w-[6px] rounded-full bg-neon shadow-[0_0_6px_var(--neon)]" />
                LIVE
              </span>
            </div>
            <div className="mt-2 flex gap-2 text-[10.5px] text-txt-mute">
              <span className="rounded border border-line bg-bg-2 px-2 py-[2px]">
                #design
              </span>
              <span className="rounded border border-line bg-bg-2 px-2 py-[2px]">
                #free
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
