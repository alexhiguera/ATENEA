import { describe, expect, it } from "vitest";
import { buildAppQuery } from "./filters";

const params = (s: string) => new URLSearchParams(s).entries();

describe("buildAppQuery", () => {
  it("añade un parámetro nuevo preservando los existentes", () => {
    expect(buildAppQuery(params("cat=dev"), { q: "next" })).toBe(
      "cat=dev&q=next",
    );
  });

  it("elimina la clave con valor vacío o null", () => {
    expect(buildAppQuery(params("cat=dev&q=next"), { q: null })).toBe(
      "cat=dev",
    );
    expect(buildAppQuery(params("tag=ctf"), { tag: "" })).toBe("");
  });

  it("trata cat=all como sin filtro", () => {
    expect(buildAppQuery(params("cat=dev&tag=ctf"), { cat: "all" })).toBe(
      "tag=ctf",
    );
  });

  it("sustituye el valor de una clave existente", () => {
    expect(buildAppQuery(params("tag=ctf"), { tag: "free" })).toBe("tag=free");
  });

  it("salida ordenada y determinista", () => {
    expect(buildAppQuery(params(""), { q: "x", cat: "dev", tag: "free" })).toBe(
      "cat=dev&q=x&tag=free",
    );
  });
});
