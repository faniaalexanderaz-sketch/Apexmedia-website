import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Cascina Valbrina, Vignale Monferrato: vini, vigne e visite in cantina";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Og() {
  const dir = join(process.cwd(), "src/lib/og");
  const [erode, switzer, foto] = await Promise.all([
    readFile(join(dir, "Erode-Italic.ttf")),
    readFile(join(dir, "Switzer.ttf")),
    readFile(join(process.cwd(), "public/foto/colline.jpg")),
  ]);
  const src = `data:image/jpeg;base64,${foto.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#F2EBDD", color: "#1C1714" }}>
        <div style={{ width: 640, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 56px" }}>
          <div style={{ fontFamily: "Switzer", fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#5E1A24" }}>Vignale Monferrato · dal 1931</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontFamily: "Erode", fontSize: 92, lineHeight: 1 }}>Cascina</div>
            <div style={{ fontFamily: "Erode", fontSize: 92, lineHeight: 1, color: "#5E1A24" }}>Valbrina</div>
            <div style={{ fontFamily: "Switzer", fontSize: 26, marginTop: 28, lineHeight: 1.35, color: "#4a3f37" }}>
              Barbera, Grignolino, Dolcetto, Cortese e un metodo classico da 14 ettari in 8 vigne.
            </div>
          </div>
          <div style={{ fontFamily: "Switzer", fontSize: 18, color: "#6b5f55" }}>Demo Apex Media · cantina non reale</div>
        </div>
        <img src={src} width={560} height={630} style={{ objectFit: "cover" }} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Erode", data: erode, style: "italic", weight: 400 },
        { name: "Switzer", data: switzer, style: "normal", weight: 400 },
      ],
    },
  );
}
