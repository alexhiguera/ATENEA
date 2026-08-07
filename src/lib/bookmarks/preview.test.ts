import { describe, expect, it } from "vitest";
import { isEphemeralPreview, previewPath } from "./preview";

describe("isEphemeralPreview", () => {
  it("detecta las capturas de Microlink, que caducan en ~18 h", () => {
    expect(
      isEphemeralPreview("https://iad.microlink.io/t0zr7DrcvyoO.png"),
    ).toBe(true);
    expect(isEphemeralPreview("https://microlink.io/shot.png")).toBe(true);
  });

  it("deja pasar las og:image, que aloja el propio sitio y no caducan", () => {
    expect(
      isEphemeralPreview("https://supabase.com/images/og/supabase.png"),
    ).toBe(false);
    expect(
      isEphemeralPreview("https://www.hackthebox.com/hubfs/OG_htb.jpg"),
    ).toBe(false);
  });

  it("no confunde un dominio que solo termina parecido", () => {
    expect(isEphemeralPreview("https://notmicrolink.io/a.png")).toBe(false);
    expect(isEphemeralPreview("https://microlink.io.evil.com/a.png")).toBe(
      false,
    );
  });

  it("es tolerante con nulos y URLs inválidas", () => {
    expect(isEphemeralPreview(null)).toBe(false);
    expect(isEphemeralPreview("")).toBe(false);
    expect(isEphemeralPreview("no-soy-una-url")).toBe(false);
  });
});

describe("previewPath", () => {
  it("pone el owner_id como primera carpeta (lo exige la RLS del bucket)", () => {
    expect(previewPath("owner-1", "bm-2", "png")).toBe("owner-1/bm-2.png");
  });
});
