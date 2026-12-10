import { ImageResponse } from "next/og";
import { LETTERE } from "@/components/Logo";
import { ANTICIPO, PACCHETTI, RATE } from "@/lib/offerta";

export const alt = "Nolo Studio: il tuo sito a rate, come uno smartphone";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Anteprima per i social, disegnata nel codice nello stile del sito. */
export default function Immagine() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse 60% 55% at 50% 38%, #5a1310 0%, #200807 45%, #060405 80%)",
          color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ color: "#E23B33", fontSize: 22, letterSpacing: 12, fontWeight: 700 }}>STUDIO</div>
        <svg width="720" height="150" viewBox="0 0 482 100" style={{ marginTop: 22 }}>
          {Object.values(LETTERE).map((d) => (
            <path key={d} d={d} fill="#F4F1F1" fillRule="evenodd" />
          ))}
        </svg>
        <div style={{ color: "#E23B33", fontSize: 20, letterSpacing: 9, fontWeight: 700, marginTop: 24 }}>
          SITI WEB | LANDING PAGE | APP
        </div>
        <div style={{ display: "flex", fontSize: 62, fontWeight: 900, letterSpacing: -2, marginTop: 44 }}>
          Il tuo sito,&nbsp;<span style={{ color: "#E23B33", fontStyle: "italic" }}>a rate.</span>
        </div>
        <div style={{ fontSize: 28, color: "#A9A3A3", marginTop: 14 }}>
          {`${ANTICIPO} € per partire · da ${PACCHETTI[0].rata} €/mese · dopo ${RATE} mesi è tuo`}
        </div>
      </div>
    ),
    size,
  );
}
