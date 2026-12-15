import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Netto Barberia, barbiere su appuntamento in Corso Roma 88 ad Alessandria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [regolare, corsivo, foto] = await Promise.all([
    readFile(join(cartella, "InstrumentSerif-Regular.ttf")),
    readFile(join(cartella, "InstrumentSerif-Italic.ttf")),
    readFile(join(cartella, "foto.jpg")),
  ]);
  const src = `data:image/jpeg;base64,${foto.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#F4F1EC", color: "#1B1B1A", fontFamily: "Serif" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1, padding: "56px 64px" }}>
          <div style={{ display: "flex", alignItems: "flex-end", fontSize: 44 }}>
            Netto
            <div style={{ width: 9, height: 9, borderRadius: 9, background: "#5B6B4F", marginLeft: 4, marginBottom: 9 }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 112, lineHeight: 0.9, letterSpacing: -3 }}>
            <span>Tagli netti,</span>
            <span style={{ fontStyle: "italic" }}>mani calme.</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, borderTop: "1px solid rgba(27,27,26,0.2)", paddingTop: 18 }}>
            <span>Corso Roma 88, Alessandria</span>
            <span style={{ fontStyle: "italic" }}>solo su appuntamento</span>
          </div>
        </div>
        <img src={src} width={520} height={630} alt="" style={{ objectFit: "cover" }} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Serif", data: regolare, style: "normal", weight: 400 },
        { name: "Serif", data: corsivo, style: "italic", weight: 400 },
      ],
    },
  );
}
