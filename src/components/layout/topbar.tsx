// Topbar del layout base (Fase 0): buscador + botón "Añadir web".
// La búsqueda en vivo (Fase 4) y el modal de añadir (Fase 2) se conectan más
// adelante; aquí solo se materializa el diseño.

export function Topbar() {
  return (
    <div className="mb-[6px] flex items-center gap-[14px]">
      <div className="relative flex-1">
        <span className="pointer-events-none absolute left-[14px] top-1/2 -translate-y-1/2 font-mono text-[13px] text-neon">
          ~/find $
        </span>
        <input
          type="text"
          placeholder="grep título · url · descripción · #tag"
          aria-label="Buscar"
          className="w-full rounded-[10px] border border-line bg-panel py-[13px] pl-[88px] pr-[16px] font-mono text-[14px] text-txt transition-colors placeholder:text-txt-mute focus:border-neon-dim focus:shadow-[0_0_0_3px_var(--neon-glow)] focus:outline-none"
        />
      </div>
      <button
        type="button"
        className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-[10px] bg-neon px-[18px] py-[13px] text-[14px] font-bold text-bg shadow-neon-glow transition-colors hover:bg-[#b4ff1a] active:scale-[.97]"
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
      </button>
    </div>
  );
}
