import { describe, expect, it } from "vitest";
import { isValidHexColor, slugify, validateCategoryInput } from "./helpers";

describe("slugify", () => {
  it("pasa a minúsculas y une con guiones", () => {
    expect(slugify("Herramientas IA")).toBe("herramientas-ia");
  });

  it("quita acentos y diacríticos", () => {
    expect(slugify("Diseño & UI")).toBe("diseno-ui");
    expect(slugify("Programación")).toBe("programacion");
  });

  it("colapsa separadores y recorta los extremos", () => {
    expect(slugify("  --Web 2.0!!  ")).toBe("web-2-0");
  });

  it("devuelve cadena vacía si no hay caracteres válidos", () => {
    expect(slugify("###")).toBe("");
  });
});

describe("isValidHexColor", () => {
  it("acepta #rgb y #rrggbb", () => {
    expect(isValidHexColor("#9fef00")).toBe(true);
    expect(isValidHexColor("#abc")).toBe(true);
  });

  it("rechaza valores inválidos", () => {
    expect(isValidHexColor("9fef00")).toBe(false);
    expect(isValidHexColor("#xyz")).toBe(false);
    expect(isValidHexColor("rojo")).toBe(false);
  });
});

describe("validateCategoryInput", () => {
  it("acepta una entrada válida", () => {
    expect(
      validateCategoryInput({ name: "Recursos", color: "#ffb13b" }),
    ).toEqual({});
  });

  it("exige nombre", () => {
    const e = validateCategoryInput({ name: "  ", color: "#fff" });
    expect(e.name).toBeDefined();
  });

  it("limita la longitud del nombre", () => {
    const e = validateCategoryInput({ name: "a".repeat(41), color: "#fff" });
    expect(e.name).toBeDefined();
  });

  it("rechaza color inválido", () => {
    const e = validateCategoryInput({ name: "OK", color: "azul" });
    expect(e.color).toBeDefined();
  });
});
