// Punto único de configuración de GSAP para la landing.
// Registra ScrollTrigger solo en cliente y reexporta gsap ya configurado.
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };
