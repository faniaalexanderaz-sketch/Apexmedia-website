import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Vetro Bar & Club, Alessandria: bar caffetteria in Via Vochieri, venerdì e sabato si balla.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Le due anime affiancate: a sinistra il giorno (tazza, disco arancio), a destra la notte (negroni, disco ambra).
function Meta({ fondo, banco, disco, testo, righe, corpi, foto, w, h }: {
  fondo: string; banco: string; disco: string; testo: string; righe: string[]; corpi: number[]; foto: string; w: number; h: number;
}) {
  return (
    <div style={{ width: 600, height: 630, display: "flex", position: "relative", background: fondo, color: testo, fontFamily: "Krona" }}>
      <div style={{ position: "absolute", left: 130, top: 300, width: 340, height: 340, borderRadius: 170, background: disco }} />
      <div style={{ position: "absolute", left: 0, top: 470, width: 600, height: 160, background: banco }} />
      <div style={{ position: "absolute", left: 44, top: 40, display: "flex", flexDirection: "column" }}>
        {righe.map((r, i) => (
          <span key={r} style={{ fontSize: corpi[i], lineHeight: 1.02, whiteSpace: "nowrap" }}>{r}</span>
        ))}
      </div>
      <img src={foto} width={w} height={h} alt="" style={{ position: "absolute", left: 300 - w / 2, top: 590 - h }} />
    </div>
  );
}

export default async function Immagine() {
  const c = join(process.cwd(), "src/lib/og");
  const [krona, tazza, negroni] = await Promise.all([
    readFile(join(c, "KronaOne.ttf")),
    readFile(join(c, "cappuccino.png"), "base64"),
    readFile(join(c, "negroni.png"), "base64"),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex" }}>
        <Meta
          fondo="#EEF1EA" banco="#BFD9CB" disco="#F0641E" testo="#15201B"
          righe={["BAR", "CAFFETTERIA", "IN VIA VOCHIERI"]} corpi={[170, 56, 49]}
          foto={`data:image/png;base64,${tazza}`} w={402} h={330}
        />
        <Meta
          fondo="#0B1F19" banco="#12352B" disco="#F2A93B" testo="#E9EFE6"
          righe={["VENERDÌ", "E SABATO", "SI BALLA"]} corpi={[88, 75, 85]}
          foto={`data:image/png;base64,${negroni}`} w={328} h={400}
        />
      </div>
    ),
    { ...size, fonts: [{ name: "Krona", data: krona, weight: 400, style: "normal" }] },
  );
}
