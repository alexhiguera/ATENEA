import Link from "next/link";
import { redirect } from "next/navigation";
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
    <main className="mx-auto max-w-[640px] px-4 py-8 md:px-[30px] md:py-[40px]">
      <Link
        href="/app"
        className="mb-7 inline-flex items-center gap-2 font-mono text-[12px] text-txt-dim transition-colors hover:text-neon"
      >
        ← volver a la biblioteca
      </Link>

      <div className="rounded-[14px] border border-line bg-panel p-6">
        <div className="flex items-center gap-4 border-b border-line pb-5">
          <span className="grid h-[52px] w-[52px] shrink-0 place-items-center rounded-full border border-line bg-panel-2 font-mono text-[22px] font-bold uppercase text-neon">
            {(user.email ?? "?").charAt(0)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate text-[18px] font-semibold text-txt-bright">
              {user.email}
            </h1>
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

        <form action={signOut} className="mt-5 border-t border-line pt-5">
          <button
            type="submit"
            className="rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim transition-colors hover:border-rose hover:text-rose"
          >
            cerrar sesión
          </button>
        </form>
      </div>
    </main>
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
