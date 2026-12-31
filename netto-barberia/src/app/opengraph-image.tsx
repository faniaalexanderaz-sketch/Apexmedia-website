import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Netto Barberia, barbiere su appuntamento in Corso Roma 88 ad Alessandria";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [leggero, medio, oggetto] = await Promise.all([
    readFile(join(cartella, "HankenGrotesk-300.ttf")),
    readFile(join(cartella, "HankenGrotesk-500.ttf")),
    readFile(join(cartella, "oggetto.jpg")),
  ]);
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#E9EBEA", color: "#1C1D1F", fontFamily: "Hanken" }}>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 580, padding: "56px 0 56px 64px" }}>
          <span style={{ fontSize: 40, fontWeight: 500, letterSpacing: -1.5 }}>Netto Barberia</span>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 78, fontWeight: 300, lineHeight: 1.02, letterSpacing: -3 }}>
            <span>Barbiere su</span>
            <span>appuntamento.</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 28, lineHeight: 1.4 }}>
            <span>Corso Roma 88, Alessandria</span>
            <span>Taglio 25 €, taglio e barba 38 €</span>
          </div>
        </div>
        <img src={`data:image/jpeg;base64,${oggetto.toString("base64")}`} width={620} height={630} alt="" />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Hanken", data: leggero, style: "normal", weight: 300 },
        { name: "Hanken", data: medio, style: "normal", weight: 500 },
      ],
    },
  );
}
