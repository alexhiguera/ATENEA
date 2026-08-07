import { describe, expect, it } from "vitest";
import {
  AVATAR_PALETTE,
  avatarCells,
  GRID,
  mulberry32,
  randomSeed,
  seedToInt,
} from "./avatar";

describe("mulberry32", () => {
  // Es lo que garantiza que tu avatar no cambie en cada recarga.
  it("es determinista: misma semilla, misma secuencia", () => {
    const a = mulberry32(12345);
    const b = mulberry32(12345);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("semillas distintas dan secuencias distintas", () => {
    const a = mulberry32(1);
    const b = mulberry32(2);
    expect(a()).not.toBe(b());
  });

  it("produce valores en [0, 1)", () => {
    const random = mulberry32(99);
    for (let i = 0; i < 500; i++) {
      const value = random();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it("reparte de forma razonablemente uniforme", () => {
    const random = mulberry32(7);
    const buckets = new Array(10).fill(0);
    const runs = 10000;
    for (let i = 0; i < runs; i++) buckets[Math.floor(random() * 10)]++;
    // Con reparto uniforme cada casilla debería rondar el 10%.
    for (const count of buckets) {
      expect(count).toBeGreaterThan(runs * 0.08);
      expect(count).toBeLessThan(runs * 0.12);
    }
  });
});

describe("randomSeed", () => {
  it("devuelve 8 caracteres hexadecimales", () => {
    expect(randomSeed()).toMatch(/^[0-9a-f]{8}$/);
  });

  it("no repite en un número alto de tiradas", () => {
    const seeds = new Set(Array.from({ length: 2000 }, randomSeed));
    // Con 32 bits, 2000 tiradas casi nunca colisionan (paradoja del cumpleaños:
    // ~0,05% esperado). Si esto falla de forma habitual, la fuente es mala.
    expect(seeds.size).toBeGreaterThan(1995);
  });
});

describe("seedToInt", () => {
  it("interpreta la semilla como hexadecimal", () => {
    expect(seedToInt("000000ff")).toBe(255);
    expect(seedToInt("ffffffff")).toBe(4294967295);
  });

  it("no revienta con una semilla corrupta", () => {
    expect(seedToInt("no-es-hex")).toBe(0);
    expect(seedToInt("")).toBe(0);
  });
});

describe("avatarCells", () => {
  it("devuelve una rejilla completa", () => {
    expect(avatarCells("deadbeef")).toHaveLength(GRID * GRID);
  });

  it("es determinista para la misma semilla", () => {
    expect(avatarCells("abc12345")).toEqual(avatarCells("abc12345"));
  });

  it("da rejillas distintas para semillas distintas", () => {
    expect(avatarCells("11111111")).not.toEqual(avatarCells("22222222"));
  });

  it("es simétrica respecto al eje vertical", () => {
    const cells = avatarCells("5f3a9c21");
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID / 2; x++) {
        expect(cells[y * GRID + x]).toBe(cells[y * GRID + (GRID - 1 - x)]);
      }
    }
  });

  it("solo usa colores de la paleta de la app", () => {
    const colors = new Set(
      avatarCells("0a1b2c3d").filter((c): c is string => c !== null),
    );
    for (const color of colors) {
      expect(AVATAR_PALETTE).toContain(color);
    }
  });

  it("deja celdas vacías: el avatar tiene silueta, no es un bloque macizo", () => {
    const cells = avatarCells("77778888");
    expect(cells.some((c) => c === null)).toBe(true);
    expect(cells.some((c) => c !== null)).toBe(true);
  });
});
