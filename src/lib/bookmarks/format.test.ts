import { describe, expect, it } from "vitest";
import { faviconInitial, relativeTime } from "./format";

const NOW = new Date("2026-06-29T12:00:00Z").getTime();
const at = (iso: string) => relativeTime(iso, NOW);

describe("relativeTime", () => {
  it("segundos → 'hace un momento'", () => {
    expect(at("2026-06-29T11:59:30Z")).toBe("hace un momento");
  });

  it("minutos", () => {
    expect(at("2026-06-29T11:55:00Z")).toBe("hace 5 min");
  });

  it("horas con singular/plural", () => {
    expect(at("2026-06-29T11:00:00Z")).toBe("hace 1 hora");
    expect(at("2026-06-29T09:00:00Z")).toBe("hace 3 horas");
  });

  it("días con singular/plural", () => {
    expect(at("2026-06-28T12:00:00Z")).toBe("hace 1 día");
    expect(at("2026-06-26T12:00:00Z")).toBe("hace 3 días");
  });

  it("semanas y meses", () => {
    expect(at("2026-06-15T12:00:00Z")).toBe("hace 2 semanas");
    expect(at("2026-04-29T12:00:00Z")).toBe("hace 2 meses");
  });

  it("fecha inválida → cadena vacía", () => {
    expect(at("no-fecha")).toBe("");
  });
});

describe("faviconInitial", () => {
  it("usa la primera letra del título", () => {
    expect(faviconInitial("Hack The Box", "https://hackthebox.com")).toBe("H");
  });

  it("cae al host cuando no hay título", () => {
    expect(faviconInitial(null, "https://www.github.com")).toBe("G");
    expect(faviconInitial("   ", "https://vercel.com")).toBe("V");
  });

  it("salta símbolos iniciales", () => {
    expect(faviconInitial("·obsidian", "https://obsidian.md")).toBe("O");
  });
});
