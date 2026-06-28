"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import { gsap } from "@/lib/gsap";

const ROWS: {
  label: string;
  browser: boolean | "warn";
  notes: boolean | "warn";
  atenea: boolean;
}[] = [
  { label: "Vista previa visual", browser: false, notes: false, atenea: true },
  { label: "Búsqueda real", browser: "warn", notes: true, atenea: true },
  {
    label: "Categorías + etiquetas",
    browser: "warn",
    notes: "warn",
    atenea: true,
  },
  {
    label: "Información automática",
    browser: false,
    notes: false,
    atenea: true,
  },
  {
    label: "Código abierto y gratis",
    browser: false,
    notes: "warn",
    atenea: true,
  },
  {
    label: "Tú controlas tus datos",
    browser: false,
    notes: false,
    atenea: true,
  },
];

function Mark({ v }: { v: boolean | "warn" }) {
  if (v === true) return <span className="text-neon">✓</span>;
  if (v === "warn") return <span className="text-amber">~</span>;
  return <span className="text-txt-mute">✕</span>;
}

export function Comparison() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".cmp-row", {
          opacity: 0,
          x: -24,
          duration: 0.5,
          stagger: 0.08,
          ease: "power2.out",
          scrollTrigger: { trigger: ".cmp-table", start: "top 80%" },
        });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} id="compare" className="relative px-6 py-28">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[.18em] text-amber">
            {"// por qué ATENEA"}
          </span>
          <h2 className="mt-3 text-[clamp(1.8rem,4vw,2.8rem)] font-bold leading-tight tracking-tight text-txt-bright">
            Lo que los marcadores nunca te dieron
          </h2>
        </div>

        <div className="cmp-table overflow-hidden rounded-[14px] border border-line">
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr] border-b border-line bg-panel/60 px-4 py-4 font-mono text-[11px] uppercase tracking-[.08em] text-txt-mute md:px-6">
            <span>Característica</span>
            <span className="text-center">Navegador</span>
            <span className="text-center">Notas</span>
            <span className="text-center text-neon">ATENEA</span>
          </div>
          {ROWS.map((r) => (
            <div
              key={r.label}
              className="cmp-row grid grid-cols-[1.6fr_1fr_1fr_1fr] items-center border-b border-line px-4 py-4 text-[14px] last:border-0 md:px-6"
            >
              <span className="text-txt">{r.label}</span>
              <span className="text-center text-[18px]">
                <Mark v={r.browser} />
              </span>
              <span className="text-center text-[18px]">
                <Mark v={r.notes} />
              </span>
              <span className="text-center text-[18px]">
                <Mark v={r.atenea} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
