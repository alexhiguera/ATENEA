import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingFooter } from "./footer";

describe("LandingFooter", () => {
  it("muestra los enlaces principales", () => {
    render(<LandingFooter />);
    expect(screen.getByRole("link", { name: /abrir app/i })).toHaveAttribute(
      "href",
      "/app",
    );
    expect(screen.getByRole("link", { name: /github/i })).toBeInTheDocument();
  });
});
