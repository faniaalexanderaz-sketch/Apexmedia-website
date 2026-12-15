import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Studio N°9, Alessandria: Il colore è una conversazione.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [bodoni, corsivo, karla, foto] = await Promise.all([
    readFile(join(cartella, "BodoniModa.ttf")),
    readFile(join(cartella, "BodoniModa-Italic.ttf")),
    readFile(join(cartella, "Karla-SemiBold.ttf")),
    readFile(join(cartella, "foto.jpg"), "base64"),
  ]);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FAF7F2", color: "#141110" }}>
        <div style={{ width: 640, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "48px 56px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "Karla", fontSize: 18, letterSpacing: 3, borderTop: "2px solid #141110", paddingTop: 12 }}>
            <span>N°9 · INVERNO 2026</span>
            <span>ALESSANDRIA</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Bodoni", fontSize: 104, lineHeight: 0.9, letterSpacing: -3 }}>Il colore è una</div>
            <div style={{ fontFamily: "Bodoni Italic", fontSize: 104, lineHeight: 1, letterSpacing: -3, color: "#B5562B" }}>conversazione.</div>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
            <span style={{ fontFamily: "Bodoni", fontSize: 44 }}>Studio</span>
            <span style={{ fontFamily: "Bodoni Italic", fontSize: 44, color: "#B5562B" }}>N°9</span>
            <span style={{ fontFamily: "Karla", fontSize: 18, marginLeft: 10 }}>Balayage, colore, tagli · Via Dante 9</span>
          </div>
        </div>
        <div style={{ width: 560, height: 630, display: "flex", position: "relative" }}>
          <img src={`data:image/jpeg;base64,${foto}`} width={560} height={630} style={{ objectFit: "cover" }} alt="" />
          <div style={{ position: "absolute", top: 40, right: 40, width: 132, height: 132, borderRadius: 66, background: "#D4F25A", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: "Bodoni Italic", fontSize: 22, lineHeight: 1.05, transform: "rotate(-12deg)" }}>
            prova il tuo colore
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Bodoni", data: bodoni, style: "normal", weight: 400 },
        { name: "Bodoni Italic", data: corsivo, style: "italic", weight: 400 },
        { name: "Karla", data: karla, style: "normal", weight: 600 },
      ],
    },
  );
}
