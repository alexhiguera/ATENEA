// GET /api/export — descarga la biblioteca del usuario como JSON (Fase 7).
// Requiere sesión; RLS garantiza que solo se exporten los datos propios.

import { createClient } from "@/lib/supabase/server";

type RawRow = {
  url: string;
  title: string | null;
  description: string | null;
  notes: string | null;
  is_favorite: boolean;
  status: string;
  created_at: string;
  category: { name: string; slug: string; color: string } | null;
  bookmark_tags: { tags: { name: string } | null }[] | null;
};

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return new Response("No autorizado", { status: 401 });
  }

  const { data, error } = await supabase
    .from("bookmarks")
    .select(
      "url, title, description, notes, is_favorite, status, created_at, category:categories(name, slug, color), bookmark_tags(tags(name))",
    )
    .order("created_at", { ascending: false });

  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  const bookmarks = ((data ?? []) as unknown as RawRow[]).map((row) => ({
    url: row.url,
    title: row.title,
    description: row.description,
    notes: row.notes,
    is_favorite: row.is_favorite,
    status: row.status,
    created_at: row.created_at,
    category: row.category?.name ?? null,
    tags: (row.bookmark_tags ?? [])
      .map((bt) => bt.tags?.name)
      .filter((name): name is string => Boolean(name)),
  }));

  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      count: bookmarks.length,
      bookmarks,
    },
    null,
    2,
  );

  return new Response(body, {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="atenea-export.json"',
    },
  });
}
