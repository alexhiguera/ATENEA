import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Topbar } from "./topbar";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Topbar", () => {
  it("muestra el buscador y el acceso al alta", () => {
    render(<Topbar />);
    expect(screen.getByLabelText("Buscar")).toBeInTheDocument();
    // Es un enlace a una pantalla propia, ya no un botón que abre un modal.
    expect(screen.getByRole("link", { name: /añadir web/i })).toHaveAttribute(
      "href",
      "/app/nuevo",
    );
  });
});
