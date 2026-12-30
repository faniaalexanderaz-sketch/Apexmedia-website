import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Officina Morandini, Alessandria: preventivo in 1 minuto, meccanica e gomme dal 1962.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const f = join(process.cwd(), "public/font");
  const [titolo, testo] = await Promise.all([
    readFile(join(f, "barlow-condensed-latin-800-italic.woff")),
    readFile(join(f, "barlow-latin-600-normal.woff")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#E7E5E0", color: "#141414" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "56px 64px 0" }}>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 36, fontFamily: "Titolo", fontStyle: "italic", fontSize: 176, lineHeight: 0.9 }}>
            <div style={{ display: "flex" }}>OFFICINA</div>
            <div style={{ display: "flex" }}>MORANDINI</div>
          </div>
          <div style={{ display: "flex", marginTop: 28, fontFamily: "Testo", fontSize: 30 }}>
            Meccanica e gomme in Via dei Carradori 14, Alessandria. Dal 1962.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "#E5431A", padding: "20px 64px", fontFamily: "Titolo", fontStyle: "italic", fontSize: 44 }}>
          <div style={{ display: "flex" }}>PREVENTIVO IN 1 MINUTO</div>
          <div style={{ display: "flex", fontFamily: "Testo", fontStyle: "normal", fontSize: 24 }}>Demo Apex Media · attività non reale</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Titolo", data: titolo, weight: 800, style: "italic" },
        { name: "Testo", data: testo, weight: 600, style: "normal" },
      ],
    },
  );
}
