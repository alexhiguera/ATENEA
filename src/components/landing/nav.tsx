"use client";

import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { useRef } from "react";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { gsap } from "@/lib/gsap";

const LINKS = [
  { href: "#features", label: "Funciones" },
  { href: "#how", label: "Cómo va" },
  { href: "#showcase", label: "Vistas" },
  { href: "#compare", label: "Por qué" },
];

export function LandingNav() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;

    // Entrada de la barra.
    gsap.from(el, { y: -80, opacity: 0, duration: 0.8, ease: "power3.out" });

    // Fondo sólido al hacer scroll.
    gsap.to(el, {
      backgroundColor: "rgba(17,25,39,.85)",
      borderColor: "rgba(47,63,89,1)",
      backdropFilter: "blur(10px)",
      duration: 0.2,
      scrollTrigger: {
        trigger: document.body,
        start: "80px top",
        toggleActions: "play none none reverse",
      },
    });
  });

  return (
    <header
      ref={ref}
      className="fixed inset-x-0 top-0 z-50 border-b border-transparent"
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-[10px]">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d] shadow-[0_0_16px_var(--neon-glow)]">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="text-neon"
              aria-hidden="true"
            >
              <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
              <path
                d="M9 12l2 2 4-4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="font-mono text-[16px] font-bold tracking-[.04em] text-txt-bright">
            ATEN<span className="text-neon">E</span>A
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="font-mono text-[13px] text-txt-dim transition-colors hover:text-neon"
            >
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/app"
            className="rounded-lg bg-neon px-4 py-2 font-mono text-[13px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a]"
          >
            Abrir app
          </Link>
        </div>
      </nav>
    </header>
  );
}
