import type { Metadata } from "next";
import { Comparison } from "@/components/landing/comparison";
import { CursorGlow } from "@/components/landing/cursor-glow";
import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { LandingFooter } from "@/components/landing/footer";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LandingNav } from "@/components/landing/nav";
import { Showcase } from "@/components/landing/showcase";

export const metadata: Metadata = {
  title: "ATENEA — Tu segunda memoria para internet",
  description:
    "Guarda, organiza y encuentra cualquier web en segundos. Pega un enlace y ATENEA extrae título, descripción, icono y preview. Open source y gratis.",
  openGraph: {
    title: "ATENEA — Tu segunda memoria para internet",
    description:
      "Guarda, organiza y encuentra cualquier web en segundos. Open source y gratis.",
    type: "website",
  },
};

export default function LandingPage() {
  return (
    <>
      <CursorGlow />
      <LandingNav />
      <main className="relative overflow-x-hidden">
        <Hero />
        <Features />
        <HowItWorks />
        <Showcase />
        <Comparison />
        <FinalCta />
      </main>
      <LandingFooter />
    </>
  );
}
