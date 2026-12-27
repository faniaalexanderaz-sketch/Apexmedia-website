import { defineConfig } from "vitest/config";

// "npm test" esegue le prove veloci; "npm run test:lento" anche quelle con FFmpeg ed esportazione vera.
export default defineConfig({
  test: { include: process.env.LENTO ? ["test/**/*.test.ts"] : ["test/*.test.ts"], testTimeout: 30000 },
});
