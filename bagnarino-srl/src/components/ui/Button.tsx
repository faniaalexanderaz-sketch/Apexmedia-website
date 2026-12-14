"use client";

import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Freccia } from "./Icone";
import { useSound } from "./useSound";
import { traccia, type Evento } from "@/lib/traccia";

/**
 * Un solo pulsante per tutto il sito.
 * Varianti: primary (pieno), secondary (contorno), ghost (solo testo), phone (numero).
 * Stati: normale, hover (fondo che si riempie da sinistra + freccia di 3px), pressione
 * (scale .98 e ombra interna, 80 ms), focus da tastiera (anello 2px a 2px), disabilitato,
 * caricamento (spinner, larghezza bloccata). Tutto lo stile sta in globals.css (.btn).
 */

type Variante = "primary" | "secondary" | "ghost" | "phone";

type Comuni = {
  variante?: Variante;
  children: ReactNode;
  /** Freccia disegnata a destra */
  freccia?: boolean;
  /** Icona a sinistra */
  icona?: ReactNode;
  piena?: boolean;
  className?: string;
  /** Evento statistico da registrare al clic */
  evento?: Evento;
  datiEvento?: Record<string, string>;
  /** Tick meccanico al clic (predefinito solo per i pulsanti pieni) */
  conSuono?: boolean;
};

type ComeLink = Comuni & { href: string; esterno?: boolean } & Omit<ComponentPropsWithoutRef<"a">, "href" | "children" | "className">;
type ComePulsante = Comuni & { href?: undefined; caricamento?: boolean } & Omit<ComponentPropsWithoutRef<"button">, "children" | "className">;

export function Button(props: ComeLink | ComePulsante) {
  const { variante = "primary", children, freccia, icona, piena, className, evento, datiEvento, conSuono } = props;
  const { play } = useSound();
  const suono = conSuono ?? variante === "primary";
  const classi = ["btn", `btn-${variante}`, piena ? "btn-piena" : "", className ?? ""].filter(Boolean).join(" ");

  const contenuto = (
    <span className="btn-contenuto">
      {icona}
      <span>{children}</span>
      {freccia && <Freccia className="btn-freccia" />}
    </span>
  );

  const alClic = () => {
    if (suono) play("tick");
    if (evento) traccia(evento, datiEvento);
  };

  if (props.href !== undefined) {
    const { href, esterno, onClick, ...resto } = props as ComeLink;
    const pulito = omettiComuni(resto);
    const gestore = (e: React.MouseEvent<HTMLAnchorElement>) => {
      alClic();
      onClick?.(e);
    };
    if (esterno || /^(https?:|tel:|mailto:)/.test(href)) {
      return (
        <a
          href={href}
          className={classi}
          onClick={gestore}
          {...(esterno ? { target: "_blank", rel: "noopener" } : {})}
          {...pulito}
        >
          {contenuto}
        </a>
      );
    }
    return (
      <Link href={href} className={classi} onClick={gestore} {...pulito}>
        {contenuto}
      </Link>
    );
  }

  const { caricamento, disabled, onClick, type, ...resto } = props as ComePulsante;
  const pulito = omettiComuni(resto);
  return (
    <button
      type={type ?? "button"}
      className={classi}
      disabled={disabled}
      aria-disabled={caricamento || undefined}
      aria-busy={caricamento || undefined}
      data-caricamento={caricamento ? "true" : undefined}
      onClick={(e) => {
        if (caricamento) {
          e.preventDefault();
          return;
        }
        alClic();
        onClick?.(e);
      }}
      {...pulito}
    >
      {contenuto}
      {caricamento && <span className="btn-spinner" aria-hidden="true" />}
    </button>
  );
}

function omettiComuni<T extends Record<string, unknown>>(o: T) {
  const c = { ...o } as Record<string, unknown>;
  for (const k of ["variante", "children", "freccia", "icona", "piena", "className", "evento", "datiEvento", "conSuono", "href", "esterno", "caricamento"]) delete c[k];
  return c;
}
