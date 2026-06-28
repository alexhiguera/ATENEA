import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Topbar } from "./topbar";

describe("Topbar", () => {
  it("muestra el buscador y el botón de añadir", () => {
    render(<Topbar />);
    expect(screen.getByLabelText("Buscar")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /añadir web/i }),
    ).toBeInTheDocument();
  });
});
