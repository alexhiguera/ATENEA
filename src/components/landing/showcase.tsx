"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

const CARDS = [
  {
    fav: "H",
    bg: "#9fef00",
    title: "Hack The Box",
    url: "hackthebox.com",
    cat: "Seguridad",
    color: "#ff5d6c",
    shot: "linear-gradient(135deg,#0a1f14,#113b22 60%,#9fef00)",
  },
  {
    fav: "C",
    bg: "#a78bfa",
    title: "Claude",
    url: "claude.ai",
    cat: "Herramientas IA",
    color: "#a78bfa",
    shot: "linear-gradient(135deg,#1a1530,#2a1f4a 60%,#0f3460)",
  },
  {
    fav: "F",
    bg: "#2ee6d6",
    title: "Figma",
    url: "figma.com",
    cat: "Diseño & UI",
    color: "#2ee6d6",
    shot: "linear-gradient(135deg,#0d1a1a,#16302e 60%,#2ee6d6)",
  },
];

const STATS = [
  { to: 100, suffix: "%", label: "código abierto" },
  { to: 2, prefix: "<", suffix: "s", label: "para guardar una web" },
  { to: 0, label: "marcadores olvidados" },
];

export function Showcase() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Frame entra con leve rotación 3D que se endereza.
        gsap.from(".showcase-frame", {
          opacity: 0,
          y: 80,
          rotateX: 12,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".showcase-frame", start: "top 80%" },
        });

        // Parallax de las tarjetas internas.
        gsap.to(".showcase-card", {
          yPercent: (i) => -8 - i * 6,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });

        // Contadores.
        for (const el of gsap.utils.toArray<HTMLElement>(".stat-num")) {
          const to = Number(el.dataset.to ?? 0);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: to,
            duration: 1.4,
            ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 90%" },
            onUpdate: () => {
              el.textContent = `${el.dataset.prefix ?? ""}${Math.round(obj.v)}${el.dataset.suffix ?? ""}`;
            },
          });
        }
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="showcase" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[.18em] text-violet">
            {"// las vistas"}
          </span>
          <h2 className="mt-3 text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-tight tracking-tight text-txt-bright">
            Un panel de control para tu colección
          </h2>
          <p className="mt-4 text-[16px] text-txt-dim">
            Tarjetas visuales para explorar, lista densa para escanear. Tú
            eliges cómo mirar tu biblioteca.
          </p>
        </div>

        {/* Frame estilo navegador */}
        <div className="showcase-frame overflow-hidden rounded-[16px] border border-line bg-bg-2 shadow-[0_40px_120px_rgba(0,0,0,.55)] [transform-style:preserve-3d]">
          <div className="flex items-center gap-2 border-b border-line bg-panel/60 px-4 py-3">
            <span className="h-3 w-3 rounded-full bg-rose/70" />
            <span className="h-3 w-3 rounded-full bg-amber/70" />
            <span className="h-3 w-3 rounded-full bg-neon/70" />
            <span className="mx-auto rounded-md border border-line bg-bg/60 px-4 py-1 font-mono text-[11px] text-txt-mute">
              atenea.app/app
            </span>
          </div>

          <div className="grid gap-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {CARDS.map((c) => (
              <article
                key={c.title}
                className="showcase-card overflow-hidden rounded-[10px] border border-line bg-gradient-to-b from-panel to-bg-2"
              >
                <div
                  className="relative h-[120px]"
                  style={{ background: c.shot }}
                >
                  <span className="absolute left-3 top-3 flex items-center gap-[6px] rounded-md border border-line bg-bg/80 px-2 py-1 font-mono text-[10px] backdrop-blur">
                    <span
                      className="h-[7px] w-[7px] rounded-[2px]"
                      style={{ background: c.color }}
                    />
                    {c.cat}
                  </span>
                </div>
                <div className="p-4">
                  <div className="flex items-center gap-[10px]">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-md font-mono text-[12px] font-bold text-bg"
                      style={{ background: c.bg }}
                    >
                      {c.fav}
                    </span>
                    <span className="text-[15px] font-semibold text-txt-bright">
                      {c.title}
                    </span>
                  </div>
                  <div className="mt-2 font-mono text-[11.5px] text-cyan">
                    {c.url}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Contadores */}
        <div className="mt-16 grid gap-8 border-t border-line pt-12 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label} className="text-center">
              <div
                className="stat-num font-mono text-[clamp(2.4rem,5vw,3.4rem)] font-bold text-neon"
                data-to={s.to}
                data-prefix={s.prefix ?? ""}
                data-suffix={s.suffix ?? ""}
              >
                {s.prefix ?? ""}0{s.suffix ?? ""}
              </div>
              <div className="mt-1 font-mono text-[12px] uppercase tracking-[.12em] text-txt-mute">
                {s.label}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 text-center">
          <Link
            href="/app"
            className="inline-flex items-center gap-2 rounded-[10px] bg-neon px-7 py-[14px] text-[15px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a]"
          >
            Probar ATENEA ahora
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
        </div>
      </div>
    </section>
  );
}
