import { ImageResponse } from "next/og";

export const alt = "Farmacia San Rocco, Alessandria: pressione, analisi rapide e consigli veri. Sotto casa.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const Q = ({ c }: { c: string }) => <div style={{ width: 52, height: 52, background: c }} />;

export default function Og() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FAF6EF", fontFamily: "serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: 800 }}>
          <div style={{ fontSize: 26, letterSpacing: 4, color: "#2F5D50", textTransform: "uppercase" }}>
            Farmacia San Rocco · Alessandria
          </div>
          <div style={{ fontSize: 76, lineHeight: 1, color: "#1C1C1A", display: "flex", flexDirection: "column" }}>
            <span>Pressione, analisi rapide e consigli veri.</span>
            <span style={{ color: "#2F5D50", fontStyle: "italic" }}>Sotto casa.</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#1C1C1A" }}>
            <span style={{ background: "#E8735A", padding: "12px 24px", borderRadius: 40 }}>Prenota un servizio</span>
          </div>
        </div>
        <div style={{ flex: 1, background: "#2F5D50", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
            <Q c="#F4D58D" />
            <div style={{ display: "flex", gap: 8 }}>
              <Q c="#E8735A" />
              <Q c="#FAF6EF" />
              <Q c="#F4D58D" />
            </div>
            <Q c="#F4D58D" />
          </div>
        </div>
      </div>
    ),
    size,
  );
}
