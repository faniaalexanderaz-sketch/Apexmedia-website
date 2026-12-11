// i18n predisposto: oggi il sito è in italiano. Per l'inglese basta NEXT_PUBLIC_LOCALE=en
// (deploy dedicato, es. en.aurumnoir.it) oppure, più avanti, il segmento [lang] nelle rotte.
import { it } from "./it";
import { en } from "./en";

export const LOCALI = { it, en } as const;
export type Locale = keyof typeof LOCALI;
export const locale: Locale = process.env.NEXT_PUBLIC_LOCALE === "en" ? "en" : "it";
export const t = LOCALI[locale];
