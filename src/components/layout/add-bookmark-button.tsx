import Link from "next/link";

/**
 * Acceso al alta de entradas. Navega a `/app/nuevo` en vez de abrir un modal:
 * en móvil una ventana emergente tapa la tab bar.
 *
 * En móvil esta acción vive en el centro de la tab bar (ver `AppShell`), así
 * que aquí se oculta.
 */
export function AddBookmarkButton() {
  return (
    <Link
      href="/app/nuevo"
      className="hidden cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] bg-neon px-[18px] py-[13px] text-[14px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a] active:scale-[.97] md:inline-flex"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M12 5v14M5 12h14" />
      </svg>
      Añadir web
    </Link>
  );
}
