import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function Home() {
  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[250px_1fr]">
      <Sidebar />

      <main className="max-w-[1240px] px-[30px] pb-[60px] pt-[22px]">
        <Topbar />

        <div className="mb-5 mt-[26px] flex items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <h1 className="font-mono text-[24px] font-bold tracking-[-.01em] text-txt-bright">
              <span className="text-neon">&gt;</span> todas las webs
            </h1>
            <div className="mt-[6px] font-mono text-[12px] text-txt-dim">
              mostrando <b className="text-neon">0</b> de 0 · sin filtros
            </div>
          </div>
        </div>

        {/* Estado vacío (Fase 0): aún no hay datos conectados. */}
        <div className="py-[70px] text-center font-mono text-txt-mute">
          <div className="mb-[6px] text-[14px] text-rose">
            {"// sin entradas"}
          </div>
          Aún no has guardado nada. La función de añadir llega en la Fase 2.
        </div>
      </main>
    </div>
  );
}
