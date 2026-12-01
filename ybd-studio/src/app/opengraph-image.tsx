import { ImageResponse } from "next/og";
import { LETTERE } from "@/components/Logo";

export const alt = "YBD Studio: video animati in abbonamento, consegna in 48 ore";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Anteprima per i social, disegnata nel codice. */
export default function Immagine() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#16121F",
          color: "#F6F1E7",
          padding: "64px 72px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="202" height="60" viewBox="0 0 336 100">
            <path d={LETTERE.Y} fill="#F6F1E7" />
            <path d={LETTERE.B} fill="#F6F1E7" fillRule="evenodd" />
            <path d={LETTERE.D} fill="#F6F1E7" fillRule="evenodd" />
            <path d="M296 8C318 22 326 78 296 92" fill="none" stroke="#D4FF3A" strokeWidth="6" strokeLinecap="round" />
            <path d="M312 20C326 36 326 64 312 80" fill="none" stroke="#D4FF3A" strokeWidth="4" strokeLinecap="round" />
            <path d="M247 62L256 38" stroke="#D4FF3A" strokeWidth="7" strokeLinecap="round" />
          </svg>
          <span style={{ fontSize: 40, fontWeight: 700 }}>Studio</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>Il reparto video della tua azienda.</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -3, color: "#D4FF3A" }}>
            Senza doverlo assumere.
          </div>
        </div>
        <div style={{ display: "flex", gap: 18, fontSize: 30 }}>
          <span style={{ background: "#D4FF3A", color: "#16121F", padding: "12px 26px", borderRadius: 999, fontWeight: 700 }}>
            Prova il primo video a 49 €
          </span>
          <span style={{ padding: "12px 0", color: "#B8B0C6" }}>Abbonamento da 190 €/mese</span>
        </div>
      </div>
    ),
    size,
  );
}
