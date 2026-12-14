import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LOGO_V1 } from "@/components/brand/logo-data";
import { SITO } from "@/config/site";

export const MISURE = { width: 1200, height: 630 };

/** Immagine 1200×630 per WhatsApp, Facebook, LinkedIn e X: logo, titolo, città e numero */
export async function immagineSocial({
  sopra = "ALESSANDRIA · REGISTRATORI DI CASSA E STAMPANTI",
  righe = ["Assistenza", "registratori", "di cassa."],
  corpo = 112,
}: { sopra?: string; righe?: string[]; corpo?: number } = {}) {
  const cartella = join(process.cwd(), "src/assets/og");
  const [archivo, plex, instrument] = await Promise.all([
    readFile(join(cartella, "archivo-800-125.ttf")),
    readFile(join(cartella, "plex-mono-500.ttf")),
    readFile(join(cartella, "instrument-sans-500.ttf")),
  ]);
  const colori = { ink: "#1B2A3A", accent: "#C9973B", muted: "#1B2A3A" } as const;
  const altezzaLogo = 30;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#F1EBE0", color: "#1B2A3A", padding: "64px 72px" }}>
        <svg viewBox={LOGO_V1.viewBox} width={(LOGO_V1.w / LOGO_V1.h) * altezzaLogo} height={altezzaLogo}>
          {LOGO_V1.parts.map((p, i) => (
            <path key={i} d={p.d} fill={colori[p.ruolo]} />
          ))}
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", fontFamily: "Plex", fontSize: 21, letterSpacing: 3, color: "#5C6068" }}>
            <div style={{ width: 28, height: 4, background: "#C9973B", marginRight: 16 }} />
            {sopra}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: "Archivo", fontSize: corpo, lineHeight: 0.94, letterSpacing: -2.5, marginTop: 26 }}>
            {righe.map((r) => (
              <span key={r}>{r}</span>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1.5px solid rgba(27,42,58,0.25)", paddingTop: 22, fontFamily: "Instrument", fontSize: 27 }}>
          <span>{SITO.rapportoOlivetti}</span>
          <span style={{ fontFamily: "Plex", fontSize: 29 }}>{SITO.telefono.visibile}</span>
        </div>
      </div>
    ),
    {
      ...MISURE,
      fonts: [
        { name: "Archivo", data: archivo, weight: 800, style: "normal" },
        { name: "Plex", data: plex, weight: 500, style: "normal" },
        { name: "Instrument", data: instrument, weight: 500, style: "normal" },
      ],
    },
  );
}
