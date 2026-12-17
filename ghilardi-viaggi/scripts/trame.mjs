/* Filigrane delle pagine (guilloche) e tessuto per il fondo senza 3D. Uso: node scripts/trame.mjs */
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";

await mkdir("public/trame", { recursive: true });
const W = 560, H = 740;
const n1 = (v) => Math.round(v * 10) / 10;

/* Rosetta: una famiglia di curve r(θ) = R·(a + b·cos(kθ + fase)) */
function rosetta(cx, cy, R, k, curve, a = 0.62, b = 0.38, passi = 220) {
  let d = "";
  for (let i = 0; i < curve; i++) {
    const fase = (i / curve) * Math.PI * 2;
    for (let j = 0; j <= passi; j++) {
      const t = (j / passi) * Math.PI * 2;
      const r = R * (a + b * Math.cos(k * t + fase));
      d += `${j ? "L" : "M"}${n1(cx + r * Math.cos(t))} ${n1(cy + r * Math.sin(t))}`;
    }
    d += "Z";
  }
  return d;
}
/* Fascia: sinusoidi intrecciate lungo una riga */
function fascia(y, alt, periodo, fili, x0 = 0, x1 = W) {
  let d = "";
  for (let i = 0; i < fili; i++) {
    const fase = (i / fili) * Math.PI * 2;
    for (let x = x0; x <= x1; x += 4) d += `${x === x0 ? "M" : "L"}${x} ${n1(y + alt * Math.sin((x / periodo) * Math.PI * 2 + fase))}`;
  }
  return d;
}
/* Campo d'onde: righe orizzontali che si gonfiano verso il centro */
function onde(y0, y1, righe) {
  let d = "";
  for (let i = 0; i < righe; i++) {
    const y = y0 + ((y1 - y0) * i) / (righe - 1);
    for (let x = 0; x <= W; x += 6) {
      const g = Math.exp(-(((x - W * 0.55) / 170) ** 2));
      d += `${x ? "L" : "M"}${x} ${n1(y + g * 16 * Math.sin(i * 0.55 + x / 46))}`;
    }
  }
  return d;
}
const svg = (dentro) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linejoin="round">${dentro}</svg>`;
const blu = (d, o = 0.11, w = 0.5) => `<path d="${d}" stroke="#1F3557" stroke-opacity="${o}" stroke-width="${w}"/>`;
const rosso = (d, o = 0.08, w = 0.5) => `<path d="${d}" stroke="#5C1F24" stroke-opacity="${o}" stroke-width="${w}"/>`;

const varianti = [
  svg(blu(rosetta(455, 590, 250, 9, 10), 0.1) + rosso(rosetta(455, 590, 150, 14, 6, 0.7, 0.3), 0.08) + blu(fascia(24, 6, 44, 7), 0.16) + blu(fascia(H - 18, 4, 30, 5), 0.12)),
  svg(blu(rosetta(70, 190, 230, 7, 9), 0.09) + rosso(rosetta(70, 190, 120, 11, 6, 0.7, 0.3), 0.07) + blu(fascia(24, 6, 44, 7), 0.16) + blu(onde(520, 705, 16), 0.09)),
  svg(blu(onde(110, 650, 38), 0.075) + rosso(rosetta(300, 372, 120, 12, 7, 0.66, 0.34), 0.07) + blu(fascia(24, 6, 44, 7), 0.16) + blu(fascia(H - 18, 4, 30, 5), 0.12)),
];
for (let i = 0; i < varianti.length; i++) {
  await writeFile(`public/trame/guilloche-${i + 1}.svg`, varianti[i]);
  console.log(`guilloche-${i + 1}.svg`, Math.round(varianti[i].length / 1024), "KB");
}

/* Tessuto: rumore fine su blu notte, in una piastrella che si ripete */
const lato = 256;
const rumore = await sharp({ create: { width: lato, height: lato, channels: 3, background: { r: 21, g: 27, b: 37 }, noise: { type: "gaussian", mean: 128, sigma: 26 } } })
  .greyscale()
  .blur(0.6)
  .png()
  .toBuffer();
await sharp({ create: { width: lato, height: lato, channels: 3, background: { r: 21, g: 27, b: 37 } } })
  .composite([{ input: rumore, blend: "soft-light" }])
  .webp({ quality: 70 })
  .toFile("public/trame/feltro.webp");
console.log("feltro.webp");
