// Impacchetta il motore delle scene (Three.js + disegno) in un solo file che la pagina del video carica.
// Esce in risorse/scena/apex-scena.js: viene servito all'anteprima e copiato nell'esportazione.
import { build } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const qui = path.dirname(fileURLToPath(import.meta.url));
const radice = path.resolve(qui, "..");

await build({
  root: radice,
  configFile: false,
  logLevel: "warn",
  publicDir: false,
  build: {
    outDir: path.join(radice, "risorse", "scena"),
    emptyOutDir: true,
    minify: true,
    sourcemap: false,
    target: "es2022",
    lib: { entry: path.join(radice, "src", "scena", "pagina.ts"), formats: ["iife"], name: "ApexScenaPacchetto", fileName: () => "apex-scena.js" },
  },
});
console.log("motore delle scene pronto: risorse/scena/apex-scena.js");
