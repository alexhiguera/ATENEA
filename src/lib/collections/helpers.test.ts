import { describe, expect, it } from "vitest";
import { slugify, validateCollectionName } from "./helpers";

describe("validateCollectionName", () => {
  it("acepta nombres válidos", () => {
    expect(validateCollectionName("Para leer")).toBeNull();
  });

  it("rechaza vacío o solo espacios", () => {
    expect(validateCollectionName("   ")).toBeDefined();
    expect(validateCollectionName("")).not.toBeNull();
  });

  it("rechaza nombres demasiado largos", () => {
    expect(validateCollectionName("x".repeat(41))).not.toBeNull();
  });

  it("rechaza nombres sin letras ni números", () => {
    expect(validateCollectionName("!!!")).not.toBeNull();
  });

  it("reexporta slugify con la misma convención", () => {
    expect(slugify("Para Leer Después")).toBe("para-leer-despues");
  });
});
