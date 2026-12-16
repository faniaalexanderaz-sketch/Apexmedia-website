// Treno del tempo di un movimento a 18.000 alternanze/ora.
// Rapporti di trasmissione credibili: bariletto 80 → pignone di centro 10,
// centro 75 → terza 10, terza 80 → quarta 10, quarta 70 → scappamento 7.
export const DENTI = {
  bariletto: 80,
  centro: { ruota: 75, pignone: 10 },
  terza: { ruota: 80, pignone: 10 },
  quarta: { ruota: 70, pignone: 10 },
  scappamento: { denti: 15, pignone: 7 },
};

/** giri all'ora di ogni ruota */
export function giriOra() {
  const centro = 1;
  const bariletto = centro * (DENTI.centro.pignone / DENTI.bariletto); // 1/8
  const terza = centro * (DENTI.centro.ruota / DENTI.terza.pignone); // 7,5
  const quarta = terza * (DENTI.terza.ruota / DENTI.quarta.pignone); // 60
  const scappamento = quarta * (DENTI.quarta.ruota / DENTI.scappamento.pignone); // 600
  return { bariletto, centro, terza, quarta, scappamento };
}

/** alternanze all'ora: ogni dente dello scappamento = un'oscillazione = due alternanze */
export function alternanzeOra() {
  return giriOra().scappamento * DENTI.scappamento.denti * 2;
}

export const FREQUENZA_HZ = alternanzeOra() / 3600 / 2; // oscillazioni al secondo (2,5)

/**
 * Angoli in gradi al tempo t (secondi simulati). Le ruote che ingranano girano
 * in verso opposto. Lo scappamento avanza a scatti, mezzo dente per alternanza.
 */
export function angoli(t: number, tBilanciere = t) {
  const g = giriOra();
  const gradi = (giri: number) => ((t * giri) / 3600) * 360;
  const passi = Math.floor(t * FREQUENZA_HZ * 2); // alternanze trascorse
  const frazione = t * FREQUENZA_HZ * 2 - passi;
  const scatto = Math.min(1, frazione / 0.18); // lo scatto dura poco, poi riposo
  const mezzoDente = 360 / DENTI.scappamento.denti / 2;
  const scappamento = (passi + 1 - Math.pow(1 - scatto, 3)) * mezzoDente;
  const ampiezza = 270;
  const bilanciere = ampiezza * Math.sin(tBilanciere * FREQUENZA_HZ * Math.PI * 2);
  return {
    bariletto: gradi(g.bariletto),
    centro: -gradi(g.centro),
    terza: gradi(g.terza),
    quarta: -gradi(g.quarta),
    scappamento,
    bilanciere,
  };
}
