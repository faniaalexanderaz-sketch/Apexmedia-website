import { ImageResponse } from "next/og";

export const alt = "Farmacia Bovone, Via San Rocco 18 ad Alessandria: negozio online, ritiro in 2 ore.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// La croce a led: nove puntini accesi su una griglia 3×3 (senza gli angoli), ripetuta più fitta.
const LATO = 9;
const acceso = (x: number, y: number) => (x >= 3 && x < 6) || (y >= 3 && y < 6);

export default function Og() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0A8F4E", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, width: 800 }}>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#FFFFFF" }}>Alessandria · Via San Rocco 18</div>
          <div style={{ fontSize: 132, fontWeight: 800, lineHeight: 0.95, letterSpacing: -3, color: "#FFFFFF", display: "flex" }}>
            Farmacia Bovone
          </div>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 700, color: "#14201A" }}>
            <span style={{ background: "#FFE566", padding: "14px 26px", borderRadius: 12 }}>Ordini online, ritiro gratis in 2 ore</span>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              padding: 26,
              borderRadius: 34,
              background: "#04281A",
            }}
          >
            {Array.from({ length: LATO }, (_, y) => (
              <div key={y} style={{ display: "flex", gap: 6 }}>
                {Array.from({ length: LATO }, (_, x) => (
                  <div
                    key={x}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      background: acceso(x, y) ? "#6DFFA8" : "#0B3B27",
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
