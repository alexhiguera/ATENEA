import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { BookmarkLibrary } from "@/components/library/bookmark-library";
import { listBookmarks } from "@/lib/bookmarks/queries";
import { listCategoriesWithCounts } from "@/lib/categories/queries";

type SearchParams = Promise<{ cat?: string; tag?: string; q?: string }>;

export default async function LibraryPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { cat = "all", tag, q } = await searchParams;
  const categories = await listCategoriesWithCounts();
  const active = categories.find((c) => c.slug === cat);
  const bookmarks = await listBookmarks({
    categoryId: active?.id,
    tagName: tag,
    q,
  });
  const title = active ? active.name.toLowerCase() : "todas las webs";

  return (
    <div className="grid min-h-screen grid-cols-1 md:grid-cols-[250px_1fr]">
      <Sidebar activeCat={cat} />

      <main className="max-w-[1240px] px-[30px] pb-[60px] pt-[22px]">
        <Topbar categories={categories} />

        <BookmarkLibrary
          bookmarks={bookmarks}
          title={title}
          activeName={active ? active.name : null}
          activeTag={tag ?? null}
          query={q ?? null}
        />
      </main>
    </div>
  );
}
