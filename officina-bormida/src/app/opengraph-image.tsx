import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Officina Bormida, Alessandria: tre generazioni di mani sporche d'olio, prezzi chiari dal primo giorno.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const f = join(process.cwd(), "public/font");
  const [esp, cond, mono] = await Promise.all([
    readFile(join(f, "archivo-expanded-800.woff")),
    readFile(join(f, "archivo-condensed-600.woff")),
    readFile(join(f, "plex-mono-600.ttf")),
  ]);
  const tacche = Array.from({ length: 56 }, (_, i) => i);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#F1EEE6", padding: 32, position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, border: "3px solid #121212", position: "relative" }}>
          <div style={{ display: "flex", position: "absolute", top: 0, left: 0, right: 0 }}>
            {tacche.map((i) => (
              <div key={i} style={{ width: 2, height: i % 5 === 0 ? 14 : 7, background: "#121212", marginLeft: 18 }} />
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "44px 40px 0" }}>
            <div style={{ display: "flex", background: "#121212", color: "#F1EEE6", fontFamily: "Cond", fontSize: 22, padding: "4px 10px", letterSpacing: 2 }}>TAV. 01 / 06</div>
            <div style={{ display: "flex", fontFamily: "Cond", fontSize: 22, letterSpacing: 2, color: "#121212" }}>OFFICINA BORMIDA · MECCANICA E GOMME · ALESSANDRIA, DAL 1962</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", padding: "28px 40px 0", fontFamily: "Esp", fontSize: 76, lineHeight: 1, color: "#121212", letterSpacing: -2 }}>
            <div>Tre generazioni di mani</div>
            <div>sporche d&apos;olio.</div>
            <div style={{ color: "#1F3A5F" }}>Prezzi chiari.</div>
          </div>
          <div style={{ display: "flex", marginTop: "auto", borderTop: "3px solid #121212" }}>
            <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 40px", fontFamily: "Mono", fontSize: 21, color: "#121212" }}>
              Preventivo in 1 minuto · Segui la riparazione
            </div>
            <div style={{ display: "flex", alignItems: "center", background: "#FFC400", borderLeft: "3px solid #121212", padding: "22px 36px", fontFamily: "Esp", fontSize: 30, color: "#121212" }}>
              SRV-011 · da 149 €
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Esp", data: esp, weight: 800, style: "normal" },
        { name: "Cond", data: cond, weight: 600, style: "normal" },
        { name: "Mono", data: mono, weight: 600, style: "normal" },
      ],
    },
  );
}
