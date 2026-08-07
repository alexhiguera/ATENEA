import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ADD_BOOKMARK_EVENT } from "@/components/library/keyboard-shortcuts";
import { AppShell } from "./app-shell";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));

const renderShell = () =>
  render(
    <AppShell>
      <p>contenido de la sidebar</p>
    </AppShell>,
  );

describe("AppShell", () => {
  it("renderiza la sidebar una sola vez (no duplica el DOM)", () => {
    renderShell();
    expect(screen.getAllByText("contenido de la sidebar")).toHaveLength(1);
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

  it("abre la hoja al pulsar Filtros y la cierra desde el fondo", async () => {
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

  it("libera el scroll del body al cerrar la hoja", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Filtros" }));
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Cerrar filtros" }));
    expect(document.body.style.overflow).not.toBe("hidden");
  });

  it("el botón central emite el evento que abre «Añadir web»", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    window.addEventListener(ADD_BOOKMARK_EVENT, onAdd);
    renderShell();

    await user.click(screen.getByRole("button", { name: "Añadir web" }));
    expect(onAdd).toHaveBeenCalledTimes(1);

    window.removeEventListener(ADD_BOOKMARK_EVENT, onAdd);
  });

  // El fallo del diseño anterior: el cajón lateral tapaba la tab bar, así que
  // abrir el menú equivalía a perder la navegación.
  it("mantiene la tab bar accesible con la hoja de filtros abierta", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Filtros" }));

    expect(screen.getByRole("link", { name: "Biblioteca" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Favoritos" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Añadir web" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Perfil" })).toBeVisible();
  });

  it("el botón Filtros alterna: un segundo toque cierra la hoja", async () => {
    const user = userEvent.setup();
    renderShell();
    const trigger = screen.getByRole("button", { name: "Filtros" });

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");

    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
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
