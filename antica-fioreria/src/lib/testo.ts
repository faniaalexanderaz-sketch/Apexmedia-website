/* Regole di scrittura comuni: prezzi, apostrofi, date. */

const numero = new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" });

/** 69 → "69,00 €" con lo spazio che non va a capo */
export function euro(n: number): string {
  return numero.format(n) + "\u00a0€";
}

/** Apostrofi e virgolette tipografici sui testi del catalogo */
export function tipo(s: string): string {
  return s
    .replace(/(\p{L})'(?=\p{L})/gu, "$1’")
    .replace(/(\p{L})'(?=\s|$|[.,;:])/gu, "$1’")
    .replace(/"([^"]+)"/g, "“$1”")
    .replace(/ - /g, ", ")
    .replace(/\.\.\./g, ".");
}

const giorno = new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Rome" });
export function giornoEsteso(d: Date): string {
  return giorno.format(d);
}
