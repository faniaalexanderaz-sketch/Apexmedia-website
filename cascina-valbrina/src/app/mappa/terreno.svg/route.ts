import { calcolaMappa, H, W } from "@/lib/terreno";

// Il terreno inciso (linee di livello, tratteggio, boschi, rio, strada) come file statico:
// si genera alla build e la pagina lo scarica solo quando la mappa sta per entrare.
export const dynamic = "force-static";

export function GET() {
  const m = calcolaMappa();
  const livelli = m.livelli
    .map((l) => `<path class="livello${l.maestra ? " maestra" : ""}" data-quota="${l.quota}" d="${l.d}"/>`)
    .join("");
  const boschi = m.boschi.map(([x, y]) => `M${x + 1.7} ${y}a1.7 1.7 0 1 0-3.4 0a1.7 1.7 0 1 0 3.4 0`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    `<path class="tratteggio" d="${m.tratteggio}"/>` +
    `<g class="livelli">${livelli}</g>` +
    `<path class="boschi" d="${boschi}"/>` +
    `<path class="rio" id="tracciato-rio" d="${m.rio}"/>` +
    `<path class="strada-bordo" d="${m.strada}"/><path class="strada" id="tracciato-strada" d="${m.strada}"/>` +
    `</svg>`;
  return new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "public, max-age=31536000, immutable" } });
}
