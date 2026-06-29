import { describe, expect, it } from "vitest";
import { MAX_TAGS_PER_BOOKMARK, normalizeTagName, parseTags } from "./helpers";

describe("normalizeTagName", () => {
  it("quita #, baja a minúsculas y sustituye espacios", () => {
    expect(normalizeTagName("#CTF")).toBe("ctf");
    expect(normalizeTagName("Self Hosted")).toBe("self-hosted");
  });

  it("quita acentos y símbolos", () => {
    expect(normalizeTagName("Diseño & UI")).toBe("diseno-ui");
  });

  it("vacío cuando no queda nada", () => {
    expect(normalizeTagName("###")).toBe("");
    expect(normalizeTagName("   ")).toBe("");
  });
});

describe("parseTags", () => {
  it("normaliza, deduplica y descarta vacías", () => {
    expect(parseTags("ctf, CTF, , pentesting")).toEqual(["ctf", "pentesting"]);
  });

  it("limita la cantidad de etiquetas", () => {
    const many = Array.from({ length: 15 }, (_, i) => `t${i}`).join(",");
    expect(parseTags(many)).toHaveLength(MAX_TAGS_PER_BOOKMARK);
  });
});
