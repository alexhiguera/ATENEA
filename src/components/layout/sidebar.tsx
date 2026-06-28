// Sidebar del layout base (Fase 0).
// Las categorías y tags son PLACEHOLDERS estáticos que materializan el diseño;
// el CRUD real llega en la Fase 1 (categorías) y Fase 4 (tags).

const CATEGORIES = [
  { label: "Todas", color: "#9fef00", count: 0, active: true },
  { label: "Herramientas IA", color: "#a78bfa", count: 0 },
  { label: "Diseño & UI", color: "#2ee6d6", count: 0 },
  { label: "Desarrollo", color: "#3b82f6", count: 0 },
  { label: "Seguridad", color: "#ff5d6c", count: 0 },
  { label: "Recursos", color: "#ffb13b", count: 0 },
];

const TAGS = ["free", "api", "opensource", "nextjs", "selfhosted", "reference"];

export function Sidebar() {
  return (
    <aside className="sticky top-0 flex h-screen flex-col overflow-y-auto border-r border-line bg-gradient-to-b from-bg-2 to-bg px-4 py-[22px]">
      {/* Marca */}
      <div className="flex items-center gap-[11px] px-[6px] pb-[22px]">
        <div className="grid h-[38px] w-[38px] shrink-0 place-items-center rounded-[9px] border border-line bg-gradient-to-br from-[#1a2535] to-[#0d141d] shadow-[0_0_0_1px_rgba(159,239,0,.15),0_0_20px_var(--neon-glow)]">
          <svg
            width="20"
            height="20"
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
        </div>
        <div>
          <div className="font-mono text-[18px] font-bold tracking-[.04em] text-txt-bright">
            ATEN<span className="text-neon">E</span>A
          </div>
          <div className="mt-px text-[10px] uppercase tracking-[.22em] text-txt-mute">
            tu biblioteca
          </div>
        </div>
      </div>

      {/* Categorías */}
      <div className="mt-[6px]">
        <SideHead>Categorías</SideHead>
        <ul className="flex flex-col gap-px">
          {CATEGORIES.map((c) => (
            <li
              key={c.label}
              className={
                c.active
                  ? "flex cursor-pointer items-center gap-[10px] rounded-lg border border-line bg-gradient-to-r from-[rgba(159,239,0,.10)] to-transparent px-[10px] py-[9px] text-[13.5px] text-txt-bright shadow-[inset_2px_0_0_var(--neon)]"
                  : "flex cursor-pointer items-center gap-[10px] rounded-lg border border-transparent px-[10px] py-[9px] text-[13.5px] text-txt-dim transition-colors hover:bg-panel hover:text-txt"
              }
            >
              <span
                className="h-2 w-2 shrink-0 rounded-[2px]"
                style={{ background: c.color }}
              />
              {c.label}
              <span
                className={`ml-auto font-mono text-[11px] ${
                  c.active ? "text-neon" : "text-txt-mute"
                }`}
              >
                {c.count}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="mt-2 flex w-full cursor-pointer items-center gap-2 rounded-lg border border-dashed border-line px-[10px] py-[9px] text-[12.5px] text-txt-mute transition-colors hover:border-neon-dim hover:text-neon"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Nueva categoría
        </button>
      </div>

      {/* Tags rápidos */}
      <div className="mt-[6px]">
        <SideHead>Tags rápidos</SideHead>
        <div className="flex flex-wrap gap-[6px] px-[6px] py-[2px]">
          {TAGS.map((t) => (
            <span
              key={t}
              className="cursor-pointer rounded-full border border-line bg-panel px-2 py-[3px] font-mono text-[11px] text-txt-dim transition-colors before:text-txt-mute before:content-['#'] hover:border-cyan/40 hover:text-cyan"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Pie */}
      <div className="mt-auto border-t border-line px-2 pb-1 pt-4 font-mono text-[11px] leading-[1.7] text-txt-mute">
        <span className="text-neon">●</span> 0 entradas
        <br />
        sync: <b className="text-neon">ok</b>
      </div>
    </aside>
  );
}

function SideHead({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-2 mt-[18px] flex items-center gap-[7px] px-2 font-mono text-[10.5px] uppercase tracking-[.16em] text-txt-mute before:h-[5px] before:w-[5px] before:rounded-full before:bg-neon before:shadow-[0_0_6px_var(--neon)] before:content-['']">
      {children}
    </div>
  );
}
