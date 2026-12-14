import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Forno Zingarelli: 48 ore di impasto, 90 secondi di forno. Pizzeria napoletana ad Alessandria.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [anton, pizza] = await Promise.all([readFile(join(cartella, "Anton.ttf")), readFile(join(cartella, "pizza.png"), "base64")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#D7261E", position: "relative", fontFamily: "Anton" }}>
        <img src={`data:image/png;base64,${pizza}`} width={760} height={548} style={{ position: "absolute", right: -170, bottom: -150, objectFit: "contain", transform: "rotate(-9deg)" }} alt="" />
        <div style={{ display: "flex", flexDirection: "column", padding: "56px 64px", textTransform: "uppercase" }}>
          <div style={{ fontSize: 30, color: "#FFF4DC", letterSpacing: 4 }}>Forno Zingarelli · Alessandria</div>
          <div style={{ fontSize: 132, lineHeight: 0.9, color: "#FFF4DC", marginTop: 24 }}>48 ore di impasto.</div>
          <div style={{ fontSize: 132, lineHeight: 0.9, color: "#141414", marginLeft: 60 }}>90 secondi</div>
          <div style={{ fontSize: 132, lineHeight: 0.9, color: "#141414", marginLeft: 60 }}>di forno.</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Anton", data: anton, weight: 400, style: "normal" }] },
  );
}
