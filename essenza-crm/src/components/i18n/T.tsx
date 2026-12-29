"use client";
import type { ElementType } from "react";
import { useLang } from "./LangProvider";

type Values = Record<string, string | number | Date>;
/**
 * stack   = cinese sopra, italiano piccolo sotto (pulsanti, titoli, voci di menu)
 * inline  = "电话 · Telefono" sulla stessa riga (etichette dei campi)
 * compact = solo cinese, l'italiano va nel tooltip (tab bar, badge, intestazioni strette)
 */
export type BiVariant = "stack" | "inline" | "compact";

export function Bi({ zh, it, variant = "stack", as, className }: { zh: string; it: string; variant?: BiVariant; as?: ElementType; className?: string }) {
  const { mode } = useLang();
  const Tag = (as ?? "span") as ElementType;
  if (mode === "it") return <Tag lang="it" className={className}>{it}</Tag>;
  if (mode === "zh" || zh === it) return <Tag lang="zh-CN" className={className} title={mode === "zh" ? undefined : it}>{zh}</Tag>;
  if (variant === "compact")
    return (
      <Tag lang="zh-CN" className={className} title={it}>
        {zh}
        <span className="sr-only" lang="it"> ({it})</span>
      </Tag>
    );
  return (
    <Tag className={`bi bi-${variant} ${className ?? ""}`}>
      <span lang="zh-CN" className="bi-zh">{zh}</span>
      <span lang="it" className="bi-it">{variant === "inline" ? <><span aria-hidden="true"> · </span>{it}</> : it}</span>
    </Tag>
  );
}

/** Testo dell'interfaccia: <T k="clients.new" /> */
export function T({ k, v, variant, as, className }: { k: string; v?: Values; variant?: BiVariant; as?: ElementType; className?: string }) {
  const { zh, it } = useLang();
  return <Bi zh={zh(k, v)} it={it(k, v)} variant={variant} as={as} className={className} />;
}
