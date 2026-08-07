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

  it("arranca con el drawer cerrado y sin fondo oscurecido", () => {
    renderShell();
    expect(screen.getByRole("button", { name: "Menú" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(
      screen.queryByRole("button", { name: "Cerrar menú" }),
    ).not.toBeInTheDocument();
  });

  it("abre el drawer al pulsar Menú y lo cierra desde el fondo", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Menú" }));
    expect(screen.getByRole("button", { name: "Menú" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );

    await user.click(screen.getByRole("button", { name: "Cerrar menú" }));
    expect(screen.getByRole("button", { name: "Menú" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
  });

  it("libera el scroll del body al cerrar el drawer", async () => {
    const user = userEvent.setup();
    renderShell();

    await user.click(screen.getByRole("button", { name: "Menú" }));
    expect(document.body.style.overflow).toBe("hidden");

    await user.click(screen.getByRole("button", { name: "Cerrar menú" }));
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
