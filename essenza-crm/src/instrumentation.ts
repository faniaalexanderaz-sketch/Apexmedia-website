/* Prepara il database all'avvio del server, prima della prima pagina.
   In modalità demo PGlite si avvia e semina i dati: farlo durante il disegno
   di una pagina rompe lo streaming della risposta (errore ArrayBuffer.transfer). */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getDb } = await import("./db");
    await getDb();
  }
}
