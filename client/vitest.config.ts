import { defineConfig } from "vitest/config";

// Kept separate from vite.config.ts so the React Router plugin isn't loaded during tests.
export default defineConfig({
  esbuild: {
    jsx: "automatic",
  },
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
    restoreMocks: true,
  },
});
