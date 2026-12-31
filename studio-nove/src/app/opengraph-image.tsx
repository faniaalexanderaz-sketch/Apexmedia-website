import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Studio N°9, colore e tagli in Via Dante 9 ad Alessandria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [gloock, figtree, ritratto] = await Promise.all([
    readFile(join(cartella, "Gloock.ttf")),
    readFile(join(cartella, "Figtree-SemiBold.ttf")),
    readFile(join(cartella, "ritratto.png"), "base64"),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#F4B58A", color: "#17120F", fontFamily: "Figtree" }}>
        <div style={{ position: "absolute", left: 40, top: -70, fontFamily: "Gloock", fontSize: 620, lineHeight: 1, letterSpacing: -18 }}>N°9</div>
        <img src={`data:image/png;base64,${ritratto}`} width={396} height={560} style={{ position: "absolute", left: 470, bottom: 0 }} alt="" />
        <div style={{ position: "absolute", left: 56, bottom: 44, width: 420, display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Gloock", fontSize: 40, lineHeight: 1.05 }}>Colore e tagli in Via Dante 9, Alessandria</div>
        </div>
        <div style={{ position: "absolute", right: 48, bottom: 44, width: 250, display: "flex", justifyContent: "flex-end", textAlign: "right", fontSize: 30, lineHeight: 1.2 }}>Balayage da 120 €</div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Gloock", data: gloock, style: "normal", weight: 400 },
        { name: "Figtree", data: figtree, style: "normal", weight: 600 },
      ],
    },
  );
}
