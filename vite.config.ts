/// <reference types="vitest/config" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    coverage: {
      provider: "v8",
      // Fase 1 close: the presentation tests have landed, so the definitive threshold is on
      // over the whole source (all:true). main.tsx (bootstrap) and the App/TreeCanvas shells
      // are counted but absorbed by the near-fully-covered domain — global stays above 80.
      all: true,
      thresholds: { lines: 80, functions: 80, branches: 75, statements: 80 },
    },
  },
});
