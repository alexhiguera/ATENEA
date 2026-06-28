import Link from "next/link";

export function LandingFooter() {
  return (
    <footer className="border-t border-line px-6 py-12">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex items-center gap-[10px]">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d]">
            <svg
              width="16"
              height="16"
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
          <span className="font-mono text-[14px] font-bold tracking-[.04em] text-txt-bright">
            ATEN<span className="text-neon">E</span>A
          </span>
        </div>

        <nav className="flex flex-wrap items-center justify-center gap-6 font-mono text-[13px] text-txt-dim">
          <a href="#features" className="transition-colors hover:text-neon">
            Funciones
          </a>
          <Link href="/app" className="transition-colors hover:text-neon">
            Abrir app
          </Link>
          <a
            href="https://github.com/TU_USUARIO/atenea"
            className="transition-colors hover:text-neon"
          >
            GitHub
          </a>
        </nav>

        <p className="font-mono text-[12px] text-txt-mute">
          Hecho con 💚 · Licencia MIT
        </p>
      </div>
    </footer>
  );
}
