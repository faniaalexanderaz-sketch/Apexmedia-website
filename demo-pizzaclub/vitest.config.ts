import { defineConfig } from "vitest/config";
import path from "node:path";
export default defineConfig({
  resolve: { alias: { "@": path.resolve("src"), "server-only": path.resolve("test/vuoto.ts") } },
  test: { testTimeout: 60000, hookTimeout: 60000 },
});
