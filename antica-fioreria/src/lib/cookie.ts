/* La scelta sui cookie si salva con la stessa chiave del sito precedente: chi ha già risposto non viene richiesto. */
export const CHIAVE_COOKIE = "afc-cookie-consent";

/* L'avviso è già nella pagina che arriva dal server, così compare col primo disegno e non dopo.
   Chi ha già scelto non lo vede nemmeno per un istante: lo nasconde questa riga, eseguita prima del disegno. */
export const PRIMA_DEL_DISEGNO =
  `try{var c=localStorage.getItem("${CHIAVE_COOKIE}");if(c==="accettato"||c==="rifiutato")document.documentElement.dataset.cookie="deciso"}catch(e){}`;
