import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Topbar } from "./topbar";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
  usePathname: () => "/app",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Topbar", () => {
  it("muestra el buscador y el botón de añadir", () => {
    render(<Topbar categories={[]} />);
    expect(screen.getByLabelText("Buscar")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /añadir web/i }),
    ).toBeInTheDocument();
  });
});
