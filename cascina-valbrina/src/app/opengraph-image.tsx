import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Cascina Valbrina, Vignale Monferrato: vini, vigne e visite in cantina";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Og() {
  const dir = join(process.cwd(), "src/lib/og");
  const [marcellus, switzer] = await Promise.all([
    readFile(join(dir, "Marcellus.ttf")),
    readFile(join(dir, "Switzer.ttf")),
  ]);
  // Barbera pieno, il nome in capitali, in basso la fascia con i sei colori dei vini.
  const tinte = ["#E7E0CC", "#D9C56A", "#C8503F", "#3B2A3A", "#3A0D15", "#161311"];
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#6B1422", color: "#F4F0E6" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "60px 64px 44px" }}>
          <div style={{ fontFamily: "Switzer", fontSize: 24 }}>Vignale Monferrato · dal 1931</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Marcellus", fontSize: 128, lineHeight: 1, letterSpacing: 4 }}>CASCINA</div>
            <div style={{ fontFamily: "Marcellus", fontSize: 128, lineHeight: 1, letterSpacing: 4 }}>VALBRINA</div>
            <div style={{ fontFamily: "Switzer", fontSize: 30, marginTop: 26, lineHeight: 1.3 }}>Sei vini da otto vigne: si comprano online o si assaggiano in cantina.</div>
          </div>
          <div style={{ fontFamily: "Switzer", fontSize: 20, opacity: 0.85 }}>Sito dimostrativo Apex Media · cantina non reale</div>
        </div>
        <div style={{ display: "flex", height: 44 }}>
          {tinte.map((t) => (
            <div key={t} style={{ flex: 1, background: t }} />
          ))}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Marcellus", data: marcellus, style: "normal", weight: 400 },
        { name: "Switzer", data: switzer, style: "normal", weight: 400 },
      ],
    },
  );
}
