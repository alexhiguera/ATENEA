import { describe, expect, it } from "vitest";
import { buildTsQuery, isSortKey, sortBookmarks } from "./search";

describe("buildTsQuery", () => {
  it("convierte términos en prefijos unidos por &", () => {
    expect(buildTsQuery("git box")).toBe("git:* & box:*");
    expect(buildTsQuery("  hack  ")).toBe("hack:*");
  });

  it("limpia caracteres especiales y vacíos", () => {
    expect(buildTsQuery("c++ !! node")).toBe("c:* & node:*");
    expect(buildTsQuery("   ")).toBe("");
    expect(buildTsQuery("")).toBe("");
  });
});

describe("isSortKey", () => {
  it("valida claves", () => {
    expect(isSortKey("recent")).toBe(true);
    expect(isSortKey("alpha")).toBe(true);
    expect(isSortKey("category")).toBe(true);
    expect(isSortKey("nope")).toBe(false);
  });
});

const mk = (over: Partial<Parameters<typeof sortBookmarks>[0][number]>) => ({
  title: null,
  url: "https://x.com",
  created_at: "2026-01-01T00:00:00Z",
  category: null,
  ...over,
});

describe("sortBookmarks", () => {
  it("recent: más reciente primero", () => {
    const list = [
      mk({ title: "A", created_at: "2026-01-01T00:00:00Z" }),
      mk({ title: "B", created_at: "2026-06-01T00:00:00Z" }),
    ];
    expect(sortBookmarks(list, "recent").map((b) => b.title)).toEqual([
      "B",
      "A",
    ]);
  });

  it("alpha: alfabético por título (acentos-insensible)", () => {
    const list = [mk({ title: "Zeta" }), mk({ title: "ánfora" })];
    expect(sortBookmarks(list, "alpha").map((b) => b.title)).toEqual([
      "ánfora",
      "Zeta",
    ]);
  });

  it("alpha: usa el host cuando no hay título", () => {
    const list = [
      mk({ title: "Beta" }),
      mk({ title: null, url: "https://aaa.com" }),
    ];
    expect(sortBookmarks(list, "alpha").map((b) => b.url)).toEqual([
      "https://aaa.com",
      "https://x.com",
    ]);
  });

  it("category: agrupa por categoría, sin categoría al final", () => {
    const list = [
      mk({ title: "1", category: null }),
      mk({ title: "2", category: { name: "Diseño" } }),
      mk({ title: "3", category: { name: "Apps" } }),
    ];
    expect(sortBookmarks(list, "category").map((b) => b.title)).toEqual([
      "3",
      "2",
      "1",
    ]);
  });

  it("no muta el array original", () => {
    const list = [mk({ title: "B" }), mk({ title: "A" })];
    const before = list.map((b) => b.title);
    sortBookmarks(list, "alpha");
    expect(list.map((b) => b.title)).toEqual(before);
  });
});
