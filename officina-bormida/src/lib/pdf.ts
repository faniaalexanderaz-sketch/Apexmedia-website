import { OFFICINA } from "@/data/officina";
import { targaLeggibile } from "@/data/auto";
import { durata } from "@/data/listino";
import { numeroPreventivo, righe, totali, type Preventivo } from "./preventivo";

// PDF vero, generato nel browser: modulo d'officina A4 con cartiglio da tavola tecnica.
// Usa gli stessi font del sito (Archivo, IBM Plex Sans, IBM Plex Mono) da /public/font.

const NERO = [0.07, 0.07, 0.07] as const;
const BLU = [0.12, 0.227, 0.373] as const;
const GIALLO = [1, 0.769, 0] as const;
const ROSSO = [0.784, 0.204, 0.122] as const;
const CARTA = [0.945, 0.933, 0.902] as const;
const GRIGIO = [0.42, 0.41, 0.39] as const;

const eur = (n: number) => `${n.toLocaleString("it-IT")} €`;

export async function creaPdfPreventivo(p: Preventivo) {
  const [{ PDFDocument, rgb }, fontkit] = await Promise.all([import("pdf-lib"), import("@pdf-lib/fontkit")]);
  const col = (c: readonly number[]) => rgb(c[0], c[1], c[2]);

  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit.default);
  const carica = (f: string) => fetch(`/font/${f}`).then((r) => r.arrayBuffer());
  const [bExp, bCond, bMono, bMonoB, bSans] = await Promise.all([
    carica("archivo-expanded-800.woff"),
    carica("archivo-condensed-600.woff"),
    carica("plex-mono-400.ttf"),
    carica("plex-mono-600.ttf"),
    carica("plex-sans-400.woff"),
  ]);
  const fExp = await doc.embedFont(bExp, { subset: true });
  const fCond = await doc.embedFont(bCond, { subset: true });
  const fMono = await doc.embedFont(bMono, { subset: true });
  const fMonoB = await doc.embedFont(bMonoB, { subset: true });
  const fSans = await doc.embedFont(bSans, { subset: true });

  const oggi = new Date();
  const numero = numeroPreventivo(p, oggi);
  const dataTesto = oggi.toLocaleDateString("it-IT", { day: "2-digit", month: "2-digit", year: "numeric" });

  doc.setTitle(`Preventivo ${numero} · ${OFFICINA.nome}`);
  doc.setAuthor(OFFICINA.nome);
  doc.setSubject("Preventivo indicativo (demo)");
  doc.setCreator("Apex Media · demo");

  const W = 595.28;
  const H = 841.89;
  const pg = doc.addPage([W, H]);
  const M = 28;

  const testo = (t: string, x: number, y: number, size: number, font = fSans, c: readonly number[] = NERO) =>
    pg.drawText(t, { x, y, size, font, color: col(c) });
  const linea = (x1: number, y1: number, x2: number, y2: number, spessore = 0.5, c: readonly number[] = NERO) =>
    pg.drawLine({ start: { x: x1, y: y1 }, end: { x: x2, y: y2 }, thickness: spessore, color: col(c) });
  const destra = (t: string, x: number, y: number, size: number, font = fMono, c: readonly number[] = NERO) =>
    testo(t, x - font.widthOfTextAtSize(t, size), y, size, font, c);
  const avvolgi = (t: string, font: typeof fSans, size: number, larghezza: number) => {
    const parole = t.split(" ");
    const out: string[] = [];
    let r = "";
    for (const w of parole) {
      const prova = r ? `${r} ${w}` : w;
      if (font.widthOfTextAtSize(prova, size) > larghezza && r) {
        out.push(r);
        r = w;
      } else r = prova;
    }
    if (r) out.push(r);
    return out;
  };

  // carta e cornice con le tacche della griglia
  pg.drawRectangle({ x: 0, y: 0, width: W, height: H, color: col(CARTA) });
  pg.drawRectangle({ x: M, y: M, width: W - 2 * M, height: H - 2 * M, borderColor: col(NERO), borderWidth: 1.2 });
  for (let x = M + 10; x < W - M; x += 10) {
    const lunga = Math.round((x - M) / 10) % 5 === 0;
    linea(x, H - M, x, H - M - (lunga ? 6 : 3), 0.35);
    linea(x, M, x, M + (lunga ? 6 : 3), 0.35);
  }

  // testata: blocco giallo con il nome
  const top = H - M;
  pg.drawRectangle({ x: M, y: top - 74, width: 300, height: 74, color: col(GIALLO) });
  linea(M + 300, top, M + 300, top - 74, 1.2);
  linea(M, top - 74, W - M, top - 74, 1.2);
  testo("OFFICINA", M + 14, top - 32, 20, fExp);
  testo("BORMIDA", M + 14, top - 54, 20, fExp);
  testo(`MECCANICA E GOMME · ALESSANDRIA · DAL ${OFFICINA.dal}`, M + 14, top - 67, 6.5, fCond);

  const xr = M + 314;
  testo("PREVENTIVO INDICATIVO", xr, top - 22, 11, fCond);
  testo("N.", xr, top - 42, 7, fMono, GRIGIO);
  testo(numero, xr + 14, top - 42, 11, fMonoB);
  testo("DATA", xr, top - 60, 7, fMono, GRIGIO);
  testo(dataTesto, xr + 28, top - 60, 10, fMono);
  destra("MOD. OB-07", W - M - 10, top - 22, 7, fMono, GRIGIO);

  // riquadro veicolo
  let y = top - 74;
  const hV = 58;
  linea(M, y - hV, W - M, y - hV, 1.2);
  testo("TARGA", M + 10, y - 14, 6.5, fCond, GRIGIO);
  // targa disegnata: bande blu ai lati
  const tx = M + 10;
  const ty = y - 48;
  pg.drawRectangle({ x: tx, y: ty, width: 132, height: 28, color: rgb(1, 1, 1), borderColor: col(NERO), borderWidth: 0.8 });
  pg.drawRectangle({ x: tx, y: ty, width: 12, height: 28, color: col(BLU) });
  pg.drawRectangle({ x: tx + 120, y: ty, width: 12, height: 28, color: col(BLU) });
  testo("I", tx + 4, ty + 4, 6, fMonoB, [1, 1, 1]);
  const tt = targaLeggibile(p.auto.targa);
  testo(tt, tx + 66 - fMonoB.widthOfTextAtSize(tt, 14) / 2, ty + 9, 14, fMonoB);

  const cv = M + 170;
  linea(cv, y, cv, y - hV, 0.5);
  testo("VEICOLO", cv + 10, y - 14, 6.5, fCond, GRIGIO);
  testo(`${p.auto.marca} ${p.auto.modello}`.slice(0, 40), cv + 10, y - 32, 12, fSans);
  testo(
    [p.auto.anno ? String(p.auto.anno) : null, p.auto.alimentazione, p.auto.riconosciuta ? "dati dalla targa" : "inserita a mano"]
      .filter(Boolean)
      .join(" · "),
    cv + 10,
    y - 47,
    8,
    fMono,
    GRIGIO,
  );

  // tabella lavori
  y -= hV;
  const cols = { cod: M + 10, nome: M + 78, tempo: W - M - 160, da: W - M - 82, a: W - M - 10 };
  pg.drawRectangle({ x: M, y: y - 20, width: W - 2 * M, height: 20, color: col(NERO) });
  const bianco = [1, 1, 1] as const;
  testo("COD.", cols.cod, y - 13, 7, fCond, bianco);
  testo("LAVORO", cols.nome, y - 13, 7, fCond, bianco);
  testo("TEMPO", cols.tempo, y - 13, 7, fCond, bianco);
  destra("DA", cols.da, y - 13, 7, fCond, bianco);
  destra("A", cols.a, y - 13, 7, fCond, bianco);
  y -= 20;

  const r = righe(p);
  for (const riga of r) {
    // con tante righe le note si tolgono, così il foglio resta di una pagina
    const note = r.length <= 6 ? avvolgi(riga.nota, fSans, 7.5, cols.tempo - cols.nome - 14) : [];
    const h = 18 + note.length * 10;
    testo(riga.codice, cols.cod, y - 14, 8, fMonoB);
    testo(riga.nome, cols.nome, y - 14, 9.5, fSans);
    note.forEach((n, i) => testo(n, cols.nome, y - 26 - i * 10, 7.5, fSans, GRIGIO));
    testo(durata(riga.minuti), cols.tempo, y - 14, 8, fMono);
    destra(eur(riga.da), cols.da, y - 14, 9, fMono);
    destra(riga.unita ? `${eur(riga.a)}*` : eur(riga.a), cols.a, y - 14, 9, fMono);
    y -= h;
    linea(M, y, W - M, y, 0.4, GRIGIO);
  }

  // totale
  const t = totali(r);
  y -= 6;
  pg.drawRectangle({ x: W - M - 250, y: y - 52, width: 250, height: 52, color: col(GIALLO) });
  linea(W - M - 250, y, W - M, y, 1.2);
  testo("TOTALE INDICATIVO IVA INCLUSA", W - M - 240, y - 14, 7, fCond);
  testo(`${eur(t.da)} – ${eur(t.a)}`, W - M - 240, y - 40, 20, fMonoB);
  testo("TEMPO DI LAVORO", M + 10, y - 14, 7, fCond, GRIGIO);
  testo(durata(t.minuti), M + 10, y - 30, 12, fMonoB);
  testo("L'AUTO RESTA DA NOI", M + 130, y - 14, 7, fCond, GRIGIO);
  testo(t.sosta, M + 130, y - 30, 10, fSans);
  if (r.some((x) => x.unita)) testo("* deposito gomme: prezzo a stagione", M + 10, y - 46, 7, fSans, GRIGIO);
  y -= 64;

  // avviso
  pg.drawRectangle({ x: M + 10, y: y - 40, width: W - 2 * M - 20, height: 40, borderColor: col(ROSSO), borderWidth: 1 });
  pg.drawRectangle({ x: M + 10, y: y - 40, width: 5, height: 40, color: col(ROSSO) });
  testo("PREZZO INDICATIVO", M + 24, y - 15, 7.5, fCond, ROSSO);
  testo("Il definitivo lo confermiamo per scritto dopo l'accettazione, prima di toccare la macchina.", M + 24, y - 30, 9, fSans);
  y -= 56;

  // condizioni
  const condizioni = [
    ["RICAMBI", "Originali o equivalenti di primo impianto, indicati voce per voce."],
    ["GARANZIA", "12 mesi sul lavoro, oltre alla garanzia del ricambio."],
    ["IMPREVISTI", "Se troviamo altro ti chiamiamo: senza il tuo sì non lo facciamo."],
    ["DIAGNOSI", "35 € a sintomo, scalati dal conto se la riparazione la fai da noi."],
  ];
  for (const [k, v] of condizioni) {
    testo(k, M + 10, y - 10, 7, fCond, BLU);
    testo(v, M + 80, y - 10, 8.5, fSans);
    y -= 16;
  }

  // firme
  y -= 14;
  const wf = (W - 2 * M - 30) / 2;
  for (const [i, k] of ["ACCETTAZIONE OFFICINA", "PER PRESA VISIONE, IL CLIENTE"].entries()) {
    const x = M + 10 + i * (wf + 10);
    pg.drawRectangle({ x, y: y - 50, width: wf, height: 50, borderColor: col(NERO), borderWidth: 0.5 });
    testo(k, x + 8, y - 12, 6.5, fCond, GRIGIO);
  }

  // cartiglio in basso, come su una tavola tecnica
  const hc = 70;
  const yc = M + hc;
  linea(M, yc, W - M, yc, 1.2);
  const c1 = M + 210;
  const c2 = W - M - 130;
  linea(c1, yc, c1, M, 0.6);
  linea(c2, yc, c2, M, 0.6);
  linea(c2, M + 35, W - M, M + 35, 0.6);
  testo(OFFICINA.nome.toUpperCase(), M + 10, yc - 18, 10, fExp);
  testo(`${OFFICINA.indirizzo} · ${OFFICINA.cap} ${OFFICINA.citta} (${OFFICINA.provincia})`, M + 10, yc - 32, 7.5, fSans);
  testo(`Tel. ${OFFICINA.telefono}`, M + 10, yc - 44, 7.5, fMono);
  testo("Lun–ven 8–12 / 14–18:30 · sab 8–12", M + 10, yc - 56, 7.5, fMono);
  testo("DEMO REALIZZATA DA APEX MEDIA", c1 + 10, yc - 18, 7.5, fCond, ROSSO);
  testo("Attività non reale: il preventivo non è stato inviato", c1 + 10, yc - 32, 7.5, fSans);
  testo("a nessuno e non ha valore commerciale.", c1 + 10, yc - 44, 7.5, fSans);
  testo("infoapex.eu", c1 + 10, yc - 58, 7.5, fMono, BLU);
  testo("FOGLIO", c2 + 8, yc - 12, 6, fCond, GRIGIO);
  testo("1 / 1", c2 + 8, yc - 27, 10, fMonoB);
  testo("SCALA", c2 + 66, yc - 12, 6, fCond, GRIGIO);
  testo("1 : 1", c2 + 66, yc - 27, 10, fMonoB);
  testo("RIF.", c2 + 8, M + 23, 6, fCond, GRIGIO);
  testo(numero, c2 + 8, M + 10, 9, fMonoB);

  const bytes = await doc.save();
  return { blob: new Blob([bytes as BlobPart], { type: "application/pdf" }), numero };
}
