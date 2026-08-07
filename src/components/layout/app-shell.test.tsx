import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FiltersButton } from "@/components/library/filters-button";
import { AppShell } from "./app-shell";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));

const renderShell = () =>
  render(
    <AppShell sidebar={<p>contenido de la sidebar</p>}>
      <main>
        <FiltersButton />
        <p>contenido de la pantalla</p>
      </main>
    </AppShell>,
  );

describe("AppShell", () => {
  it("renderiza la sidebar una sola vez (no duplica el DOM)", () => {
    renderShell();
    expect(screen.getAllByText("contenido de la sidebar")).toHaveLength(1);
  });

  it("la tab bar solo lleva destinos globales, no filtros", () => {
    renderShell();
    expect(
      screen.getByRole("link", { name: "Biblioteca" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Favoritos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Perfil" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ajustes" })).toHaveAttribute(
      "href",
      "/app/ajustes",
    );
  });

  it("arranca con la hoja cerrada y sin fondo oscurecido", () => {
    renderShell();
    expect(screen.getByRole("button", { name: "Filtros" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(
      screen.queryByRole("button", { name: "Cerrar filtros" }),
    ).not.toBeInTheDocument();
  });

  // El disparador vive en la biblioteca (contenido), no en el armazón: los
  // filtros son contextuales de esa pantalla.
  it("abre la hoja desde el botón de filtros del contenido", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Filtros" }));
    expect(screen.getByRole("button", { name: "Filtros" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Cerrar filtros" }));
    expect(screen.getByRole("button", { name: "Filtros" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("el botón de filtros alterna: un segundo toque cierra la hoja", async () => {
    const user = userEvent.setup();
    renderShell();
    const trigger = screen.getByRole("button", { name: "Filtros" });

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("libera el scroll del body al cerrar la hoja", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Filtros" }));
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Cerrar filtros" }));
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  // El fallo del diseño anterior: el panel tapaba la tab bar, así que abrirlo
  // equivalía a perder la navegación.
  it("mantiene la tab bar accesible con la hoja abierta", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Filtros" }));

    expect(screen.getByRole("link", { name: "Biblioteca" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Añadir web" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Ajustes" })).toBeVisible();
  });

  // El alta es una pantalla, no un modal: en móvil una ventana emergente
  // taparía la tab bar.
  it("el botón central lleva a la pantalla de alta", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Añadir web" })).toHaveAttribute(
      "href",
      "/app/nuevo",
    );
  });

  it("marca Biblioteca como pestaña activa en /app sin filtros", () => {
    renderShell();
    expect(screen.getByRole("link", { name: "Biblioteca" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByRole("link", { name: "Favoritos" })).not.toHaveAttribute(
      "aria-current",
    );
  });
});

describe("FiltersButton", () => {
  it("no renderiza nada fuera del AppShell (sin contexto)", () => {
    render(<FiltersButton />);
    expect(
      screen.queryByRole("button", { name: "Filtros" }),
    ).not.toBeInTheDocument();
  });
});
