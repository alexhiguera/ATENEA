import { describe, expect, it } from "vitest";
import { mapMicrolinkResponse } from "./fetch-meta";

const URL = "https://hackthebox.com";

describe("mapMicrolinkResponse", () => {
  it("mapea los campos de Microlink a BookmarkMeta", () => {
    const meta = mapMicrolinkResponse(URL, {
      status: "success",
      data: {
        title: "Hack The Box",
        description: "Plataforma de ciberseguridad gamificada.",
        url: "https://hackthebox.com",
        logo: { url: "https://hackthebox.com/favicon.png" },
        image: { url: "https://hackthebox.com/og.png" },
        screenshot: null,
      },
    });

    expect(meta).toEqual({
      url: "https://hackthebox.com",
      title: "Hack The Box",
      description: "Plataforma de ciberseguridad gamificada.",
      faviconUrl: "https://hackthebox.com/favicon.png",
      screenshotUrl: "https://hackthebox.com/og.png",
    });
  });

  // La og:image gana: es permanente y gratis, mientras que la captura caduca
  // en ~18 h y consume la cuota de 25/día del plan gratuito de Microlink.
  it("prefiere image (og:image) sobre screenshot cuando existen ambas", () => {
    const meta = mapMicrolinkResponse(URL, {
      data: {
        screenshot: { url: "https://x/shot.png" },
        image: { url: "https://x/og.png" },
      },
    });
    expect(meta.screenshotUrl).toBe("https://x/og.png");
  });

  it("usa la captura cuando el sitio no tiene og:image", () => {
    const meta = mapMicrolinkResponse(URL, {
      data: { screenshot: { url: "https://x/shot.png" } },
    });
    expect(meta.screenshotUrl).toBe("https://x/shot.png");
  });

  it("usa el host como título cuando falta y deja nulos los campos ausentes", () => {
    const meta = mapMicrolinkResponse("https://www.ejemplo.com/ruta", {
      data: { title: "   ", description: null },
    });
    expect(meta.title).toBe("ejemplo.com");
    expect(meta.description).toBeNull();
    expect(meta.faviconUrl).toBeNull();
    expect(meta.screenshotUrl).toBeNull();
  });

  it("usa la url normalizada cuando Microlink no devuelve url", () => {
    const meta = mapMicrolinkResponse(URL, { data: {} });
    expect(meta.url).toBe(URL);
  });
});
