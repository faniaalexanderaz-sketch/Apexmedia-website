import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Vetro Bar & Club, Alessandria: caffè alle 7, spritz alle 18, il sabato DJ set.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const c = join(process.cwd(), "src/lib/og");
  const [anton, gloock, notte] = await Promise.all([
    readFile(join(c, "Anton.ttf")),
    readFile(join(c, "Gloock.ttf")),
    readFile(join(c, "notte.jpg"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative" }}>
        <div style={{ width: 600, height: 630, background: "#F6EFE4", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "56px 60px", fontFamily: "Gloock", color: "#1F1A17" }}>
          <div style={{ fontSize: 64 }}>Vetro</div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 70, lineHeight: 1.02, whiteSpace: "nowrap" }}>
            <span>Caffè alle 7.</span>
            <span style={{ color: "#C65D3B", marginLeft: 40 }}>Spritz alle 18.</span>
          </div>
          <div style={{ fontSize: 26, color: "#5C6B3A", fontFamily: "Anton", letterSpacing: 3 }}>VIA VOCHIERI 58 · ALESSANDRIA</div>
        </div>
        <div style={{ width: 600, height: 630, display: "flex", position: "relative", background: "#0B0B12" }}>
          <img src={`data:image/jpeg;base64,${notte}`} width={600} height={630} style={{ position: "absolute", inset: 0, opacity: 0.55, objectFit: "cover" }} alt="" />
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "flex-end", padding: "56px 56px", fontFamily: "Anton", color: "#F2F0EA", fontSize: 104, lineHeight: 0.9, width: "100%" }}>
            <span>SABATO</span>
            <span>SI ALZA</span>
            <span style={{ color: "#FF2E88" }}>IL VOLUME.</span>
            <span style={{ fontSize: 26, color: "#C6FF3D", letterSpacing: 3, marginTop: 22 }}>VEN E SAB · DJ SET DALLE 23:30</span>
          </div>
        </div>
        <svg width="80" height="630" viewBox="0 0 80 630" style={{ position: "absolute", left: 560, top: 0 }}>
          <path d="M44 0 L30 150 L56 250 L26 400 L50 500 L36 630" fill="none" stroke="#FF2E88" strokeWidth="4" />
        </svg>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Anton", data: anton, weight: 400, style: "normal" },
        { name: "Gloock", data: gloock, weight: 400, style: "normal" },
      ],
    },
  );
}
