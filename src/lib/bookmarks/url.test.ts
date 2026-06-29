import { describe, expect, it } from "vitest";
import { displayHost, isValidUrl, normalizeUrl } from "./url";

describe("normalizeUrl", () => {
  it("añade https:// cuando falta el esquema", () => {
    expect(normalizeUrl("ejemplo.com")).toBe("https://ejemplo.com/");
    expect(normalizeUrl("ejemplo.com/ruta")).toBe("https://ejemplo.com/ruta");
  });

  it("pasa el host a minúsculas", () => {
    expect(normalizeUrl("https://Ejemplo.COM/Ruta")).toBe(
      "https://ejemplo.com/Ruta",
    );
  });

  it("elimina parámetros de tracking utm_* y conocidos", () => {
    expect(
      normalizeUrl(
        "https://ejemplo.com/p?utm_source=x&utm_medium=y&id=42&fbclid=z&gclid=w",
      ),
    ).toBe("https://ejemplo.com/p?id=42");
  });

  it("quita la barra final salvo en la raíz", () => {
    expect(normalizeUrl("https://ejemplo.com/blog/")).toBe(
      "https://ejemplo.com/blog",
    );
    expect(normalizeUrl("https://ejemplo.com/")).toBe("https://ejemplo.com/");
  });

  it("conserva el hash", () => {
    expect(normalizeUrl("https://ejemplo.com/doc#seccion")).toBe(
      "https://ejemplo.com/doc#seccion",
    );
  });

  it("rechaza entradas no válidas o sin punto en el host", () => {
    expect(normalizeUrl("")).toBeNull();
    expect(normalizeUrl("   ")).toBeNull();
    expect(normalizeUrl("no es una url")).toBeNull();
    expect(normalizeUrl("localhost")).toBeNull();
  });

  it("rechaza esquemas que no sean http(s)", () => {
    expect(normalizeUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeUrl("ftp://ejemplo.com")).toBeNull();
  });
});

describe("isValidUrl", () => {
  it("acepta URLs válidas y rechaza basura", () => {
    expect(isValidUrl("github.com")).toBe(true);
    expect(isValidUrl("https://github.com/a/b")).toBe(true);
    expect(isValidUrl("???")).toBe(false);
  });
});

describe("displayHost", () => {
  it("devuelve el host sin www", () => {
    expect(displayHost("https://www.ejemplo.com/ruta")).toBe("ejemplo.com");
    expect(displayHost("ejemplo.com")).toBe("ejemplo.com");
  });
});
