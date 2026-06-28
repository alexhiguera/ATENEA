"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

const STEPS = [
  {
    n: "01",
    title: "Pega el enlace",
    desc: "Copia cualquier URL y pégala en ATENEA. No necesitas saber nada más.",
  },
  {
    n: "02",
    title: "Se rellena solo",
    desc: "Microlink extrae título, descripción, icono y una preview del sitio en segundos.",
  },
  {
    n: "03",
    title: "Categoriza y etiqueta",
    desc: "Elige categoría, añade tus tags y una nota personal si quieres. Listo.",
  },
  {
    n: "04",
    title: "Encuéntralo siempre",
    desc: "Busca y filtra al instante. Tu biblioteca crece sin convertirse en un cajón de sastre.",
  },
];

export function HowItWorks() {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Scroll horizontal pinneado solo en pantallas grandes con motion.
      mm.add(
        "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
        () => {
          const el = track.current;
          if (!el) return;
          const distance = el.scrollWidth - window.innerWidth;

          gsap.to(el, {
            x: -distance,
            ease: "none",
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: () => `+=${distance}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          gsap.from(".step-card", {
            opacity: 0,
            y: 40,
            duration: 0.6,
            stagger: 0.15,
            scrollTrigger: { trigger: root.current, start: "top 70%" },
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} id="how" className="relative overflow-hidden">
      <div className="mx-auto max-w-6xl px-6 pt-28">
        <span className="font-mono text-[11px] uppercase tracking-[.18em] text-cyan">
          {"// cómo funciona"}
        </span>
        <h2 className="mt-3 max-w-2xl text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-tight tracking-tight text-txt-bright">
          De un enlace perdido a tu biblioteca, en cuatro pasos
        </h2>
      </div>

      <div className="mt-14 md:flex md:h-screen md:items-center">
        <div
          ref={track}
          className="flex flex-col gap-6 px-6 md:flex-row md:gap-8 md:px-[8vw]"
        >
          {STEPS.map((s) => (
            <article
              key={s.n}
              className="step-card flex w-full shrink-0 flex-col justify-between rounded-[16px] border border-line bg-gradient-to-b from-panel to-bg-2 p-8 md:h-[58vh] md:w-[60vw] lg:w-[44vw]"
            >
              <div className="font-mono text-[64px] font-bold leading-none text-neon/20">
                {s.n}
              </div>
              <div>
                <h3 className="text-[26px] font-semibold text-txt-bright">
                  {s.title}
                </h3>
                <p className="mt-3 max-w-md text-[15px] leading-relaxed text-txt-dim">
                  {s.desc}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
