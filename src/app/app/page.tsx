import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { listCategoriesWithCounts } from "@/lib/categories/queries";

type SearchParams = Promise<{ cat?: string }>;

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { cat = "all" } = await searchParams;
  const categories = await listCategoriesWithCounts();
  const active = categories.find((c) => c.slug === cat);
  const title = active ? active.name.toLowerCase() : "todas las webs";

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[250px_1fr]">
      <Sidebar activeCat={cat} />

      <main className="max-w-[1240px] px-[30px] pb-[60px] pt-[22px]">
        <Topbar categories={categories} />

        <div className="mb-5 mt-[26px] flex items-end justify-between gap-4 border-b border-line pb-4">
          <div>
            <h1 className="font-mono text-[24px] font-bold tracking-[-.01em] text-txt-bright">
              <span className="text-neon">&gt;</span> {title}
            </h1>
            <div className="mt-[6px] font-mono text-[12px] text-txt-dim">
              {categories.length}{" "}
              {categories.length === 1 ? "categoría" : "categorías"} ·{" "}
              {active ? (
                <>
                  filtrando por <b className="text-neon">{active.name}</b>
                </>
              ) : (
                "sin filtros"
              )}
            </div>
          </div>
        </div>

        {/* Estado vacío: los bookmarks llegan en la Fase 2. */}
        <div className="py-[70px] text-center font-mono text-txt-mute">
          <div className="mb-[6px] text-[14px] text-rose">
            {"// sin entradas"}
          </div>
          Aún no has guardado webs. La función de añadir llega en la Fase 2.
        </div>
      </main>
    </div>
  );
}
