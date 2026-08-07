import { AppShell } from "@/components/layout/app-shell";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { DataManagement } from "@/components/library/data-management";
import { signOut } from "@/lib/auth/actions";

/**
 * Es la única pantalla de `/app` sin datos propios, así que Next intentaría
 * prerenderizarla y fallaría: el `useSearchParams` del armazón no se puede
 * evaluar en build. Marcarla dinámica es además lo correcto — está tras
 * autenticación y su sidebar depende del usuario.
 */
export const dynamic = "force-dynamic";

/**
 * Ajustes de la app: apariencia, datos y sesión. Antes vivían dentro de Perfil,
 * que mezclaba «quién eres» con «cómo se comporta la app».
 */
export default function SettingsPage() {
  return (
    <AppShell
      sidebar={
        <Sidebar activeCat="all" activeFav={false} activeCollection={null} />
      }
    >
      <main className="mx-auto w-full max-w-[640px] px-4 pb-[104px] pt-6 md:px-[30px] md:pb-[60px] md:pt-[40px]">
        <h1 className="mb-5 font-mono text-[20px] font-bold tracking-[-.01em] text-txt-bright md:text-[24px]">
          <span className="text-neon">&gt;</span> ajustes
        </h1>

        <div className="flex flex-col gap-3">
          <Section title="Apariencia">
            <Row
              label="Tema"
              hint="Claro u oscuro. Se recuerda en este dispositivo."
            >
              <ThemeToggle />
            </Row>
          </Section>

          <Section title="Datos">
            <div className="px-4 py-4">
              <DataManagement />
            </div>
          </Section>

          <Section title="Atajos de teclado">
            <Row label="Buscar" hint="Enfoca el buscador de la biblioteca">
              <Kbd>⌘K</Kbd>
            </Row>
            <Row label="Nueva entrada" hint="Abre la pantalla de alta">
              <Kbd>N</Kbd>
            </Row>
          </Section>

          <Section title="Sesión">
            <form action={signOut} className="px-4 py-4">
              <button
                type="submit"
                className="min-h-[44px] w-full rounded-lg border border-line px-4 py-[10px] font-mono text-[13px] text-txt-dim transition-colors hover:border-rose hover:text-rose md:w-auto"
              >
                cerrar sesión
              </button>
            </form>
          </Section>
        </div>
      </main>
    </AppShell>
  );
}

function Section({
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

/** Fila de ajuste: etiqueta a la izquierda, control a la derecha. */
function Row({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-[60px] items-center justify-between gap-4 px-4 py-3">
      <div className="min-w-0">
        <div className="text-[14px] text-txt-bright">{label}</div>
        {hint && (
          <div className="mt-[2px] text-[12px] leading-[1.4] text-txt-mute">
            {hint}
          </div>
        )}
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="rounded-[5px] border border-line bg-bg-2 px-[9px] py-[5px] font-mono text-[11.5px] text-txt-dim">
      {children}
    </kbd>
  );
}
