import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker } from "./color-picker";

describe("ColorPicker", () => {
  it("renderiza los swatches y refleja el valor en el input oculto", () => {
    const { container } = render(
      <ColorPicker value="#9fef00" onChange={() => {}} />,
    );
    const hidden = container.querySelector('input[type="hidden"]');
    expect(hidden).toHaveValue("#9fef00");
    // El swatch activo se marca con aria-pressed.
    expect(
      screen.getByRole("button", { name: "Color #9fef00" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("llama a onChange al pulsar un swatch", async () => {
    const onChange = vi.fn();
    render(<ColorPicker value="#9fef00" onChange={onChange} />);
    await userEvent.click(
      screen.getByRole("button", { name: "Color #2ee6d6" }),
    );
    expect(onChange).toHaveBeenCalledWith("#2ee6d6");
  });
});
