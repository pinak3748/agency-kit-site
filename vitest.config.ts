import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    css: false,
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["lib/**/*.ts"],
      exclude: ["lib/**/*.test.ts", "lib/GSAPAnimations.ts", "lib/blog.ts"],
    },
  },
  // Bypass project postcss.config.mjs (Tailwind v4 plugin) — tests don't process CSS.
  css: {
    postcss: { plugins: [] },
  },
  resolve: {
    alias: {
      "@": resolve(projectRoot, "."),
    },
  },
});
