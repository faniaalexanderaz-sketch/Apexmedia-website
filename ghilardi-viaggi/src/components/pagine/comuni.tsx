"use client";
/* Pezzi condivisi dalle pagine: fotografia incollata, campo di modulo, casella da barrare, contatore. */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import elenco from "@/lib/foto.json";
import { suonaPenna } from "@/lib/suoni";

export type NomeFoto = keyof typeof elenco;
export const FOTO = elenco as Record<string, { w: number; h: number; sfoc: string; alt: string; luogo: string | null; autore: string; autoreUrl: string; fonte: string }>;

const LARGHEZZE = [640, 1280, 2400];
export const sorgenti = (nome: string, est: "avif" | "webp") =>
  LARGHEZZE.filter((w, i) => i === 0 || FOTO[nome].w > LARGHEZZE[i - 1])
    .map((w) => `/foto/${nome}-${w}.${est} ${Math.min(w, FOTO[nome].w)}w`)
    .join(", ");

/* Fotografia: segnaposto sfocato, AVIF e WebP, caricamento pigro, e una tendina che la scopre da sinistra. */
export function Foto({
  nome, sizes, style, className, fuoco = "50% 50%", didascalia, tendina = true, subito = false, onClick, etichettaAzione,
}: {
  nome: string; sizes: string; style?: CSSProperties; className?: string; fuoco?: string; didascalia?: string; tendina?: boolean; subito?: boolean;
  onClick?: () => void; etichettaAzione?: string;
}) {
  const f = FOTO[nome];
  const [vista, setVista] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth > 0) setVista(true);
  }, [nome]);
  if (!f) return null;
  const dentro = (
    <>
      <span className="sfoc" style={{ backgroundImage: `url(${f.sfoc})`, backgroundPosition: fuoco }} aria-hidden="true" />
      <picture>
        <source type="image/avif" srcSet={sorgenti(nome, "avif")} sizes={sizes} />
        <source type="image/webp" srcSet={sorgenti(nome, "webp")} sizes={sizes} />
        <img
          ref={img}
          src={`/foto/${nome}-1280.webp`}
          alt={f.alt}
          width={f.w}
          height={f.h}
          loading={subito ? "eager" : "lazy"}
          decoding="async"
          style={{ objectPosition: fuoco }}
          onLoad={() => setVista(true)}
        />
      </picture>
      {tendina && <span className="velo" data-vista={vista ? "" : undefined} aria-hidden="true" />}
    </>
  );
  return (
    <figure className={`foto ${className ?? ""}`} style={style}>
      {onClick ? (
        <button type="button" className="foto-b" onClick={onClick} aria-label={etichettaAzione}>
          {dentro}
        </button>
      ) : (
        dentro
      )}
      {didascalia && <figcaption>{didascalia}</figcaption>}
    </figure>
  );
}

/* Dopo un invio con errori il focus va al primo campo da correggere (o al primo controllo del gruppo con l'errore). */
export function alPrimoErrore(modulo: HTMLElement | null) {
  requestAnimationFrame(() => {
    const primo = modulo?.querySelector<HTMLElement>('[aria-invalid="true"], .errore');
    if (!primo) return;
    let meta: HTMLElement | undefined = primo;
    if (!primo.matches('[aria-invalid="true"]')) {
      const prima = (el: Element) => !!(el.compareDocumentPosition(primo) & Node.DOCUMENT_POSITION_FOLLOWING);
      meta = Array.from(primo.parentElement?.querySelectorAll<HTMLElement>("input:not([disabled]), button:not([disabled]), select, textarea") ?? []).find(prima);
    }
    if (!meta) return;
    meta.focus({ preventScroll: true });
    // la pagina del telefono scorre al suo interno: si porta il campo in vista senza muovere il foglio
    const pagina = meta.closest<HTMLElement>(".pg-in");
    if (pagina && pagina.scrollHeight > pagina.clientHeight) {
      const r = meta.getBoundingClientRect();
      const c = pagina.getBoundingClientRect();
      if (r.top < c.top + 8 || r.bottom > c.bottom - 8) pagina.scrollTop += r.top - c.top - c.height / 3;
    }
  });
}

/* Riga di modulo: etichetta in piccolo maiuscolo sopra, una linea sotto. */
export function Campo({
  etichetta, errore, children, nota,
}: { etichetta: string; errore?: string; nota?: string; children: (p: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string; onInput: () => void }) => ReactNode }) {
  const id = useId();
  return (
    <div className="campo" data-err={errore ? "" : undefined}>
      <label className="eti" htmlFor={id}>
        {etichetta}
      </label>
      {children({ id, "aria-invalid": errore ? true : undefined, "aria-describedby": errore ? `${id}-e` : nota ? `${id}-n` : undefined, onInput: suonaPenna })}
      {nota && !errore && (
        <span className="nota-campo" id={`${id}-n`}>
          {nota}
        </span>
      )}
      {errore && (
        <span className="errore" id={`${id}-e`} role="alert">
          {errore}
        </span>
      )}
    </div>
  );
}

/* Casella da barrare (radio o checkbox): un quadrato con la croce. */
export function Scelta({
  tipo = "radio", nome, valore, scelto, onScelta, children, disabilitata,
}: { tipo?: "radio" | "checkbox"; nome: string; valore: string; scelto: boolean; onScelta: () => void; children: ReactNode; disabilitata?: boolean }) {
  return (
    <label className="scelta" data-off={disabilitata ? "" : undefined}>
      <input type={tipo} name={nome} value={valore} checked={scelto} onChange={onScelta} disabled={disabilitata} />
      <span className="quadro" aria-hidden="true" />
      <span className="mono">{children}</span>
    </label>
  );
}

export function Conta({ etichetta, valore, min, max, onCambia, unita }: { etichetta: string; valore: number; min: number; max: number; onCambia: (n: number) => void; unita?: string }) {
  return (
    <div className="conta-riga" role="group" aria-label={etichetta}>
      <span className="eti">{etichetta}</span>
      <div className="conta">
        <button type="button" onClick={() => onCambia(Math.max(min, valore - 1))} disabled={valore <= min} aria-label={`${etichetta}: uno in meno`}>
          −
        </button>
        <output aria-live="polite">
          {valore}
          {unita && <small> {unita}</small>}
        </output>
        <button type="button" onClick={() => onCambia(Math.min(max, valore + 1))} disabled={valore >= max} aria-label={`${etichetta}: uno in più`}>
          +
        </button>
      </div>
    </div>
  );
}

/* Timbro di conferma: l'unico altro posto, oltre ai visti, in cui compare il carattere stencil. */
export function Bollo({ testo, sotto }: { testo: string; sotto: string }) {
  return (
    <div className="bollo" aria-hidden="true">
      <span>{testo}</span>
      <small>{sotto}</small>
    </div>
  );
}
