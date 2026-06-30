import type { MetadataRoute } from "next";

// Web App Manifest (Fase 8): hace ATENEA instalable como PWA.
// Next.js enlaza este manifest automáticamente al existir app/manifest.ts.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ATENEA — Tu biblioteca personal de webs y herramientas",
    short_name: "ATENEA",
    description:
      "Guarda, organiza y encuentra cualquier sitio web en segundos. Tu segunda memoria para internet.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#111927",
    theme_color: "#111927",
    lang: "es",
    categories: ["productivity", "utilities"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
