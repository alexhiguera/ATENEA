import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    css: false,
  },
  resolve: {
    alias: {
      "@": resolve(__dirname, "./src"),
      // `server-only` no tiene equivalente en el entorno de test; lo neutralizamos.
      "server-only": resolve(__dirname, "./vitest.server-only-stub.ts"),
    },
  },
});
