import { resolve } from "node:path";
import { defineConfig } from "electron-vite";
import react from "@vitejs/plugin-react";

// Regole di sicurezza della pagina: niente rete, tranne l'anteprima servita dal motore su 127.0.0.1.
const REGOLE = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: http://127.0.0.1:*", // i loghi del kit, serviti dal motore
  "font-src 'self'",
  "frame-src http://127.0.0.1:*",
  "media-src http://127.0.0.1:* blob:",
  "connect-src 'self' http://127.0.0.1:*",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

export default defineConfig({
  main: {
    build: {
      rolldownOptions: {
        input: { index: resolve(__dirname, "src/main/index.ts"), motore: resolve(__dirname, "src/motore/processo.ts") },
      },
    },
  },
  preload: {
    build: { rolldownOptions: { input: { index: resolve(__dirname, "src/preload/index.ts") } } },
  },
  renderer: {
    root: resolve(__dirname, "src/renderer"),
    build: { rolldownOptions: { input: { index: resolve(__dirname, "src/renderer/index.html") } } },
    plugins: [
      react(),
      {
        name: "apex-regole-pagina",
        transformIndexHtml: { order: "post", handler: (html, ctx) => (ctx.server ? html : html.replace("<!--REGOLE-->", `<meta http-equiv="Content-Security-Policy" content="${REGOLE}">`)) },
      },
    ],
  },
});
