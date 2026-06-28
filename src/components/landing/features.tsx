"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

type Feature = {
  icon: React.ReactNode;
  title: string;
  desc: string;
  accent: string;
};

const FEATURES: Feature[] = [
  {
    accent: "var(--neon)",
    title: "Guarda en un segundo",
    desc: "Pega la URL y la información se rellena sola: título, descripción, icono y preview.",
    icon: <path d="M5 12h14M13 6l6 6-6 6" />,
  },
  {
    accent: "var(--cyan)",
    title: "Ver antes de entrar",
    desc: "Cada web es una tarjeta con su imagen de portada. Como un resultado de Google, pero visual.",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="14" rx="2" />
        <path d="M3 13l5-4 4 3 3-2 6 5" />
      </>
    ),
  },
  {
    accent: "var(--violet)",
    title: "Organiza a tu manera",
    desc: "Categorías con color y etiquetas para agrupar exactamente como tú piensas.",
    icon: (
      <>
        <path d="M3 7h7l2 2h9v9a2 2 0 0 1-2 2H3z" />
      </>
    ),
  },
  {
    accent: "var(--amber)",
    title: "Encuentra al instante",
    desc: "Busca por nombre, dirección, descripción o etiqueta mientras escribes. Sin esperas.",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="M21 21l-4.3-4.3" />
      </>
    ),
  },
  {
    accent: "var(--blue)",
    title: "Dos formas de verlo",
    desc: "Vista de tarjetas para explorar o vista de lista para escanear muchas webs de un vistazo.",
    icon: (
      <>
        <rect x="3" y="4" width="7" height="7" rx="1" />
        <rect x="14" y="4" width="7" height="7" rx="1" />
        <path d="M3 16h18M3 20h18" />
      </>
    ),
  },
  {
    accent: "var(--rose)",
    title: "Tus datos son tuyos",
    desc: "Código abierto y opción de instalarlo en tu propio servidor. Sin ataduras.",
    icon: (
      <>
        <rect x="4" y="10" width="16" height="10" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
  },
];

export function Features() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".feature-head", {
          y: 30,
          opacity: 0,
          duration: 0.7,
          ease: "power3.out",
          scrollTrigger: { trigger: ".feature-head", start: "top 85%" },
        });
        gsap.from(".feature-card", {
          y: 50,
          opacity: 0,
          duration: 0.6,
          ease: "power3.out",
          stagger: 0.08,
          scrollTrigger: { trigger: ".feature-grid", start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  // Tilt 3D sutil al mover el ratón sobre la tarjeta.
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card, {
      rotateY: px * 8,
      rotateX: -py * 8,
      duration: 0.4,
      ease: "power2.out",
      transformPerspective: 700,
    });
  };
  const onLeave = (e: React.PointerEvent<HTMLDivElement>) =>
    gsap.to(e.currentTarget, { rotateY: 0, rotateX: 0, duration: 0.5 });

  return (
    <section ref={root} id="features" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <div className="feature-head mb-14 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[.18em] text-neon">
            {"// funciones"}
          </span>
          <h2 className="mt-3 text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-tight tracking-tight text-txt-bright">
            Todo lo que tus marcadores deberían hacer
          </h2>
        </div>

        <div className="feature-grid grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              onPointerMove={onMove}
              onPointerLeave={onLeave}
              className="feature-card group rounded-[14px] border border-line bg-gradient-to-b from-panel to-bg-2 p-6 transition-colors hover:border-[rgba(159,239,0,.35)] [transform-style:preserve-3d]"
            >
              <span
                className="grid h-11 w-11 place-items-center rounded-[10px] border border-line"
                style={{
                  background: `color-mix(in srgb, ${f.accent} 14%, transparent)`,
                }}
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke={f.accent}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {f.icon}
                </svg>
              </span>
              <h3 className="mt-5 text-[17px] font-semibold text-txt-bright">
                {f.title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-txt-dim">
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
