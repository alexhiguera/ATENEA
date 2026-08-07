import { AddBookmarkForm } from "@/components/layout/add-bookmark-form";
import { AppShell } from "@/components/layout/app-shell";
import { Sidebar } from "@/components/layout/sidebar";
import { listCategoriesWithCounts } from "@/lib/categories/queries";

/**
 * Alta de una entrada. Es una pantalla propia, no un modal: en móvil una
 * ventana emergente tapa la tab bar y rompe la sensación de app.
 */
export default async function NewBookmarkPage() {
  const categories = await listCategoriesWithCounts();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <AppShell>
        <Sidebar activeCat="all" activeFav={false} activeCollection={null} />
      </AppShell>

      <main className="mx-auto w-full max-w-[640px] px-4 pb-[104px] pt-6 md:px-[30px] md:pb-[60px] md:pt-[40px]">
        <h1 className="mb-5 font-mono text-[20px] font-bold tracking-[-.01em] text-txt-bright md:text-[24px]">
          <span className="text-neon">&gt;</span> nueva entrada
        </h1>

        <div className="rounded-[14px] border border-line bg-panel p-4 md:p-6">
          <AddBookmarkForm categories={categories} />
        </div>
      </main>
    </div>
  );
}
