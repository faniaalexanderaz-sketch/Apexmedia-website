import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "Studio Legale Ferraris & Bianchi, Alessandria: l'indice dello studio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Og() {
  const f = (n: string) => readFile(path.join(process.cwd(), "src/app/fonts", n));
  const [luce, corsivo, sans] = await Promise.all([f("spectral-latin-300-normal.woff"), f("spectral-latin-300-italic.woff"), f("albert-sans-latin-500-normal.woff")]);
  const voci = ["Lo studio", "Di cosa ci occupiamo", "Come lavoriamo", "Quanto costa", "Gli avvocati", "Prima consulenza"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F5F2EA", color: "#1A1A1A", padding: "56px 64px", fontFamily: "Spectral" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 470, borderTop: "2px solid #1A1A1A", paddingTop: 28 }}>
          <div style={{ fontFamily: "Albert", fontSize: 18, letterSpacing: 3, color: "#6E6A62" }}>STUDIO LEGALE · ALESSANDRIA</div>
          <div style={{ fontSize: 112, lineHeight: 0.92, marginTop: 40, letterSpacing: -3 }}>Ferraris</div>
          <div style={{ display: "flex", fontSize: 112, lineHeight: 0.92, letterSpacing: -3 }}>
            <span style={{ fontStyle: "italic", color: "#8E2A22", marginRight: 14 }}>&amp;</span>Bianchi
          </div>
          <div style={{ fontFamily: "Albert", fontSize: 22, marginTop: "auto", color: "#1A1A1A" }}>Prima consulenza · 45 minuti · 60 €</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", marginLeft: 56, flex: 1, borderTop: "2px solid #1A1A1A", paddingTop: 18 }}>
          {voci.map((v, i) => (
            <div key={v} style={{ display: "flex", alignItems: "baseline", borderBottom: "1px solid rgba(26,26,26,.22)", padding: "13px 0" }}>
              <span style={{ fontFamily: "Albert", fontSize: 34, width: 44, color: i === 5 ? "#8E2A22" : "#1A1A1A" }}>{i + 1}</span>
              <span style={{ fontSize: 34 }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Spectral", data: luce, weight: 300, style: "normal" },
        { name: "Spectral", data: corsivo, weight: 300, style: "italic" },
        { name: "Albert", data: sans, weight: 500, style: "normal" },
      ],
    },
  );
}
