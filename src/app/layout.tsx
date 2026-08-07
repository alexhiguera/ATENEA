import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Inter para contenido legible (títulos, párrafos).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// JetBrains Mono para datos (URLs, etiquetas, metadatos, números).
const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ATENEA — Tu biblioteca personal de webs y herramientas",
  description:
    "Guarda, organiza y encuentra cualquier sitio web en segundos. Un gestor de marcadores moderno, visual y de código abierto.",
  applicationName: "ATENEA",
  appleWebApp: { capable: true, title: "ATENEA", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#111927",
};

// Aplica el tema (claro/oscuro) antes del primer pintado para evitar parpadeo.
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('atenea:theme');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark';}document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: script propio anti-parpadeo de tema, sin datos externos */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full">
        {children}
        {/* Métricas de Vercel: solo se cargan en despliegues de Vercel. */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
