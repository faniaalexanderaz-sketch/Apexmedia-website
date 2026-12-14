import { LOGO_MONO, LOGO_V1, LOGO_V2, LOGO_V3, type DatiLogo } from "./logo-data";

/**
 * Logo Bagnarino s.r.l. — tracciati generati da strumenti/logo.py dai contorni
 * veri di Archivo (800, larghezza 125) e IBM Plex Mono 500. Niente font da caricare:
 * è nitido a qualunque misura e uguale ovunque.
 *
 * Variante 1: simbolo + BAGNARINO + s.r.l. sulla linea di base.
 * Variante 2: solo logotipo con il filetto ocra e "Alessandria ... s.r.l." sotto.
 * Variante 3 (in uso in testata e piè di pagina): "insegna", la B di bagnarinocoworking.it alta due righe.
 */

export type VarianteLogo = "v1" | "v2" | "v3" | "mono";
export type TonoLogo = "chiaro" | "scuro" | "bianco";

const DATI: Record<VarianteLogo, DatiLogo> = { v1: LOGO_V1, v2: LOGO_V2, v3: LOGO_V3, mono: LOGO_MONO };

const COLORI: Record<TonoLogo, Record<"ink" | "accent" | "muted", string>> = {
  chiaro: { ink: "#1B2A3A", accent: "#C9973B", muted: "#1B2A3A" },
  scuro: { ink: "#F1EBE0", accent: "#C9973B", muted: "#F1EBE0" },
  bianco: { ink: "#FFFFFF", accent: "#FFFFFF", muted: "#FFFFFF" },
};

export function Logo({
  variante = "v1",
  tono = "chiaro",
  className,
  titolo = "Bagnarino s.r.l.",
  decorativo = false,
}: {
  variante?: VarianteLogo;
  tono?: TonoLogo;
  className?: string;
  titolo?: string;
  /** true quando accanto c'è già il nome in testo (evita di leggerlo due volte) */
  decorativo?: boolean;
}) {
  const d = DATI[variante];
  const c = COLORI[tono];
  return (
    <svg
      viewBox={d.viewBox}
      className={className}
      role={decorativo ? undefined : "img"}
      aria-label={decorativo ? undefined : titolo}
      aria-hidden={decorativo || undefined}
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      {d.parts.map((p, i) => (
        <path key={i} d={p.d} fill={c[p.ruolo]} />
      ))}
    </svg>
  );
}

/** Rapporto larghezza/altezza: serve a riservare lo spazio giusto (niente salti) */
export const proporzioneLogo = (v: VarianteLogo) => DATI[v].w / DATI[v].h;
