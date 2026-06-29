import { describe, expect, it } from "vitest";
import { hasErrors, validateBookmarkInput } from "./helpers";

describe("validateBookmarkInput", () => {
  it("acepta una URL válida sin errores", () => {
    expect(validateBookmarkInput({ url: "github.com" })).toEqual({});
  });

  it("exige la URL", () => {
    expect(validateBookmarkInput({ url: "   " }).url).toBeDefined();
  });

  it("rechaza URLs no válidas", () => {
    expect(validateBookmarkInput({ url: "no-es-url" }).url).toBeDefined();
  });

  it("rechaza títulos demasiado largos", () => {
    const errors = validateBookmarkInput({
      url: "github.com",
      title: "x".repeat(201),
    });
    expect(errors.title).toBeDefined();
  });
});

describe("hasErrors", () => {
  it("detecta presencia de errores", () => {
    expect(hasErrors({})).toBe(false);
    expect(hasErrors({ url: "x" })).toBe(true);
  });
});
