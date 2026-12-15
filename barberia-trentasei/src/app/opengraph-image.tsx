import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Barberia Trentasei, Alessandria: Entra spettinato. Esci come si deve.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [rye, serif, foto] = await Promise.all([
    readFile(join(cartella, "Rye.ttf")),
    readFile(join(cartella, "DMSerifDisplay.ttf")),
    readFile(join(cartella, "foto.jpg"), "base64"),
  ]);
  const strisce = "repeating-linear-gradient(-45deg, #B23A2B 0 16px, #F3EADB 16px 32px, #8FB8C9 32px 48px, #F3EADB 48px 64px)";

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#1E4D3A", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 30, backgroundImage: strisce, display: "flex" }} />
        <div style={{ display: "flex", flexDirection: "column", padding: "52px 0 0 64px", width: 720 }}>
          <div style={{ fontFamily: "Rye", fontSize: 40, color: "#E0A526" }}>Trentasei</div>
          <div style={{ fontFamily: "DM Serif", fontSize: 30, color: "#F3EADB", marginTop: 4 }}>Barberia · Via San Lorenzo 36, Alessandria</div>
          <div style={{ fontFamily: "DM Serif", fontSize: 108, lineHeight: 0.95, color: "#F3EADB", marginTop: 46 }}>Entra spettinato.</div>
          <div style={{ fontFamily: "DM Serif", fontSize: 108, lineHeight: 0.95, color: "#E0A526" }}>Esci come si deve.</div>
        </div>
        <div style={{ position: "absolute", right: 70, top: 46, width: 380, height: 500, display: "flex", borderRadius: "190px 190px 8px 8px", overflow: "hidden", border: "8px solid #F3EADB", transform: "rotate(3deg)" }}>
          <img src={`data:image/jpeg;base64,${foto}`} width={380} height={500} style={{ objectFit: "cover" }} alt="" />
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Rye", data: rye, weight: 400, style: "normal" },
        { name: "DM Serif", data: serif, weight: 400, style: "normal" },
      ],
    },
  );
}
