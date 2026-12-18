import { createTranslator } from "next-intl";
import it from "../../messages/it-IT.json";
import zh from "../../messages/zh-CN.json";
import type { LangMode } from "./enums";

/* Traduzioni: i testi stanno in messages/zh-CN.json e messages/it-IT.json,
   con le stesse chiavi. Qui si creano due "traduttori" (next-intl), uno per lingua. */

type Values = Record<string, string | number | Date>;
type Tr = (key: string, values?: Values) => string;

function make(locale: string, messages: unknown): Tr {
  const t = createTranslator({
    locale,
    messages: messages as Record<string, string>,
    onError: () => {},
    getMessageFallback: ({ namespace, key }) => [namespace, key].filter(Boolean).join("."),
  }) as unknown as Tr;
  return (key, values) => t(key, values);
}

export const tZh = make("zh-CN", zh);
export const tIt = make("it-IT", it);

/** Testo "principale" per la modalità attiva (in doppia lingua è il cinese). */
export function tPrimary(mode: LangMode, key: string, values?: Values): string {
  return mode === "it" ? tIt(key, values) : tZh(key, values);
}

/** Per attributi (title, aria-label, placeholder): in doppia lingua "中文 · Italiano". */
export function tBoth(mode: LangMode, key: string, values?: Values): string {
  if (mode === "it") return tIt(key, values);
  if (mode === "zh") return tZh(key, values);
  return `${tZh(key, values)} · ${tIt(key, values)}`;
}

export function pickName(mode: LangMode, zhName: string, itName: string): string {
  return mode === "it" ? itName : zhName;
}
