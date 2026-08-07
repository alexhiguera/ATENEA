import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Sidebar } from "@/components/layout/sidebar";
import { TagChip } from "@/components/library/tag-chip";
import { relativeTime } from "@/lib/bookmarks/format";
import { getLibraryStats } from "@/lib/bookmarks/stats";
import { listCategoriesWithCounts } from "@/lib/categories/queries";
import { listCollectionsWithCounts } from "@/lib/collections/queries";
import { createClient } from "@/lib/supabase/server";
import { listTagsWithCounts } from "@/lib/tags/queries";

/** Cuántos elementos se muestran en los rankings antes de cortar. */
const TOP_N = 5;

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // El middleware ya protege /app, pero nos aseguramos el tipo no nulo.
  if (!user) redirect("/login");

  const [stats, categories, collections, tags] = await Promise.all([
    getLibraryStats(),
    listCategoriesWithCounts(),
    listCollectionsWithCounts(),
    listTagsWithCounts(),
  ]);

  const memberSince = new Date(user.created_at).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const topCategories = [...categories]
    .sort((a, b) => b.count - a.count)
    .filter((c) => c.count > 0)
    .slice(0, TOP_N);
  const topCollections = [...collections]
    .sort((a, b) => b.count - a.count)
    .slice(0, TOP_N);
  const topTags = [...tags].sort((a, b) => b.count - a.count).slice(0, 12);

  return (
    <AppShell
      sidebar={
        <Sidebar activeCat="all" activeFav={false} activeCollection={null} />
      }
    >
      <main className="mx-auto w-full max-w-[680px] px-4 pb-[104px] pt-6 md:px-[30px] md:pb-[60px] md:pt-[40px]">
        {/* Identidad */}
        <header className="mb-5 flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border border-line bg-panel-2 font-mono text-[26px] font-bold uppercase text-neon shadow-[0_0_0_1px_rgba(159,239,0,.15),0_0_24px_var(--neon-glow)]">
            {(user.email ?? "?").charAt(0)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[19px] font-semibold leading-tight text-txt-bright md:text-[22px]">
              {user.email}
            </h1>
            <p className="mt-[3px] font-mono text-[11.5px] text-txt-mute">
              miembro desde {memberSince}
            </p>
          </div>
        </header>

        {/* Cifras principales: 2 columnas en móvil, 4 en escritorio. */}
        <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-4">
          <Stat label="entradas" value={stats.total} accent />
          <Stat label="favoritos" value={stats.favorites} />
          <Stat label="categorías" value={categories.length} />
          <Stat label="listas" value={collections.length} />
        </div>

        <div className="mb-3 grid grid-cols-2 gap-3 md:grid-cols-3">
          <Stat label="etiquetas" value={tags.length} />
          <Stat label="últimos 30 días" value={stats.addedLast30Days} />
          <Stat
            label="sin categoría"
            value={stats.uncategorized}
            tone={stats.uncategorized > 0 ? "warn" : undefined}
          />
        </div>

        {stats.lastAddedAt && (
          <p className="mb-5 px-1 font-mono text-[11.5px] text-txt-mute">
            última entrada guardada {relativeTime(stats.lastAddedAt)}
          </p>
        )}

        <div className="flex flex-col gap-3">
          {topCategories.length > 0 && (
            <Panel title="Categorías más usadas">
              {topCategories.map((c) => (
                <RankRow
                  key={c.id}
                  href={`/app?cat=${c.slug}`}
                  label={c.name}
                  count={c.count}
                  total={stats.total}
                  color={c.color}
                />
              ))}
            </Panel>
          )}

          {topCollections.length > 0 && (
            <Panel title="Listas">
              {topCollections.map((c) => (
                <RankRow
                  key={c.id}
                  href={`/app?col=${c.slug}`}
                  label={c.name}
                  count={c.count}
                  total={stats.total}
                  color="var(--cyan)"
                />
              ))}
            </Panel>
          )}

          {topTags.length > 0 && (
            <Panel title="Etiquetas más usadas">
              <div className="flex flex-wrap gap-[6px] px-4 py-4">
                {topTags.map((t) => (
                  <TagChip key={t.id} name={t.name} count={t.count} />
                ))}
              </div>
            </Panel>
          )}
        </div>

        {stats.total === 0 && (
          <div className="rounded-[14px] border border-line bg-panel px-4 py-10 text-center">
            <p className="mb-1 font-mono text-[13px] text-rose">
              {"// biblioteca vacía"}
            </p>
            <p className="mb-5 text-[13px] text-txt-dim">
              Guarda tu primera web y aquí verás cómo crece tu colección.
            </p>
            <Link
              href="/app/nuevo"
              className="inline-flex min-h-[44px] items-center rounded-[10px] bg-neon px-5 py-3 font-mono text-[13px] font-bold text-bg"
            >
              añadir la primera
            </Link>
          </div>
        )}
      </main>
    </AppShell>
  );
}

function Stat({
  label,
  value,
  accent,
  tone,
}: {
  label: string;
  value: number;
  accent?: boolean;
  tone?: "warn";
}) {
  const valueColor =
    tone === "warn" ? "text-amber" : accent ? "text-neon" : "text-txt-bright";
  return (
    <div className="rounded-[12px] border border-line bg-panel px-3 py-4 text-center">
      <div
        className={`font-mono text-[26px] font-bold leading-none ${valueColor}`}
      >
        {value}
      </div>
      <div className="mt-[6px] font-mono text-[10px] uppercase tracking-[.08em] text-txt-mute">
        {label}
      </div>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-[14px] border border-line bg-panel">
      <h2 className="border-b border-line px-4 py-3 font-mono text-[11px] uppercase tracking-[.1em] text-txt-mute">
        {title}
      </h2>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

/** Fila de ranking con barra proporcional. Navega al filtro correspondiente. */
function RankRow({
  href,
  label,
  count,
  total,
  color,
}: {
  href: string;
  label: string;
  count: number;
  total: number;
  color: string;
}) {
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;

  return (
    <Link
      href={href}
      className="flex min-h-[52px] items-center gap-3 px-4 py-3 transition-colors hover:bg-panel-2"
    >
      <span
        className="h-[9px] w-[9px] shrink-0 rounded-[3px]"
        style={{ background: color }}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] text-txt-bright">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="mt-[6px] block h-[3px] w-full overflow-hidden rounded-full bg-bg-2"
        >
          <span
            className="block h-full rounded-full"
            style={{ width: `${percent}%`, background: color }}
          />
        </span>
      </span>
      <span className="shrink-0 font-mono text-[12px] text-txt-mute">
        {count}
      </span>
    </Link>
  );
}
