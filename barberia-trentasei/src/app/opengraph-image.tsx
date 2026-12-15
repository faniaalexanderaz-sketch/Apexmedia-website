import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Barberia Trentasei, Alessandria: Entra spettinato. Esci come si deve.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [titoli, mono, foto] = await Promise.all([
    readFile(join(cartella, "BigShoulders.ttf")),
    readFile(join(cartella, "SpaceMono.ttf")),
    readFile(join(cartella, "foto.jpg"), "base64"),
  ]);
  const osso = "#ECE6DA";
  const riga = { fontFamily: "Titoli", fontSize: 112, lineHeight: 0.86, color: osso, textTransform: "uppercase" as const, display: "flex" };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0C0C0C", position: "relative" }}>
        <div style={{ position: "absolute", right: 64, top: 56, width: 380, height: 475, display: "flex" }}>
          <img src={`data:image/jpeg;base64,${foto}`} width={380} height={475} style={{ objectFit: "cover" }} alt="" />
        </div>
        <div style={{ display: "flex", flexDirection: "column", padding: "52px 0 0 60px" }}>
          <div style={{ display: "flex", fontFamily: "Mono", fontSize: 22, color: osso, letterSpacing: 2, textTransform: "uppercase" }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: "#E0301E", marginRight: 14, marginTop: 6 }} />
            Barberia Trentasei — Alessandria
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 40 }}>
            <div style={riga}>Entra</div>
            <div style={riga}>spettinato.</div>
            <div style={riga}>Esci come</div>
            <div style={{ ...riga, color: "#E0301E" }}>si deve.</div>
          </div>
        </div>
        <div style={{ position: "absolute", left: 60, right: 64, bottom: 34, display: "flex", justifyContent: "space-between", fontFamily: "Mono", fontSize: 20, color: osso, textTransform: "uppercase" }}>
          <span>Via San Lorenzo 36</span>
          <span>Taglio 20 € · 30 min</span>
          <span>Prenoti online</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Titoli", data: titoli, weight: 800, style: "normal" },
        { name: "Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}
