import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Forno Zingarelli: pizza napoletana a legna in via Milano 41, Alessandria.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Immagine() {
  const cartella = join(process.cwd(), "src/lib/og");
  const [bevan, pizza] = await Promise.all([readFile(join(cartella, "Bevan.ttf")), readFile(join(cartella, "pizza.png"), "base64")]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#FBF6EC", position: "relative", fontFamily: "Bevan" }}>
        <img src={`data:image/png;base64,${pizza}`} width={640} height={638} style={{ position: "absolute", right: -40, bottom: -70, width: 820, height: 818 }} alt="" />
        <div style={{ display: "flex", flexDirection: "column", padding: "58px 64px" }}>
          <div style={{ fontSize: 30, color: "#1A1512" }}>Forno Zingarelli</div>
          <div style={{ fontSize: 104, lineHeight: 1, color: "#CF2E1D", marginTop: 34 }}>Pizza</div>
          <div style={{ fontSize: 104, lineHeight: 1, color: "#CF2E1D" }}>napoletana</div>
          <div style={{ fontSize: 104, lineHeight: 1, color: "#CF2E1D" }}>a legna.</div>
          <div style={{ fontSize: 28, color: "#1A1512", marginTop: 40 }}>Via Milano 41, Alessandria</div>
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Bevan", data: bevan, weight: 400, style: "normal" }] },
  );
}
