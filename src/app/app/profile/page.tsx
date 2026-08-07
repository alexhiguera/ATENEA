import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DataManagement } from "@/components/library/data-management";
import { signOut } from "@/lib/auth/actions";
import {
  countAllBookmarks,
  listCategoriesWithCounts,
} from "@/lib/categories/queries";
import { createClient } from "@/lib/supabase/server";
import { listTagsWithCounts } from "@/lib/tags/queries";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  // El middleware ya protege /app, pero nos aseguramos el tipo no nulo.
  if (!user) redirect("/login");

  const [bookmarks, categories, tags] = await Promise.all([
    countAllBookmarks(),
    listCategoriesWithCounts(),
    listTagsWithCounts(),
  ]);

  const memberSince = new Date(user.created_at).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    // Mismo armazón que la biblioteca: en móvil conserva la tab bar (no es una
    // pantalla emergente) y en escritorio gana la sidebar, que antes no tenía.
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <AppShell>
        <Sidebar activeCat="all" activeFav={false} activeCollection={null} />
      </AppShell>

      <main className="mx-auto w-full max-w-[640px] px-4 pb-[104px] pt-6 md:px-[30px] md:pb-[60px] md:pt-[40px]">
        <h1 className="mb-5 font-mono text-[20px] font-bold tracking-[-.01em] text-txt-bright md:text-[24px]">
          <span className="text-neon">&gt;</span> perfil
        </h1>

        <div className="rounded-[14px] border border-line bg-panel p-4 md:p-6">
          <div className="flex items-center gap-4 border-b border-line pb-5">
            <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border border-line bg-panel-2 font-mono text-[22px] font-bold uppercase text-neon">
              {(user.email ?? "?").charAt(0)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[18px] font-semibold text-txt-bright">
                {user.email}
              </p>
              <p className="font-mono text-[11.5px] text-txt-mute">
                miembro desde {memberSince}
              </p>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 py-5">
            <Stat label="entradas" value={bookmarks} />
            <Stat label="categorías" value={categories.length} />
            <Stat label="etiquetas" value={tags.length} />
          </dl>

          <div className="border-t border-line pt-5">
            <h2 className="mb-3 font-mono text-[12px] uppercase tracking-[.08em] text-txt-dim">
              Gestión de datos
            </h2>
            <DataManagement />
          </div>

          {/* En móvil el pie de la sidebar está oculto, así que el selector de
            tema tiene que estar aquí o quedaría inalcanzable. */}
          <div className="mt-5 flex items-center justify-between border-t border-line pt-5">
            <h2 className="font-mono text-[12px] uppercase tracking-[.08em] text-txt-dim">
              Tema
            </h2>
            <ThemeToggle />
          </div>

          <form action={signOut} className="mt-5 border-t border-line pt-5">
            <button
              type="submit"
              className="min-h-[44px] w-full rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim transition-colors hover:border-rose hover:text-rose md:w-auto"
            >
              cerrar sesión
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-[10px] border border-line bg-bg-2 px-3 py-4 text-center">
      <div className="font-mono text-[24px] font-bold text-neon">{value}</div>
      <div className="font-mono text-[10.5px] uppercase tracking-[.08em] text-txt-mute">
        {label}
      </div>
    </div>
  );
}
