import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import {
  PDFDocument, appendBezierCurve, clip, closePath, endPath, lineTo, moveTo, popGraphicsState, pushGraphicsState, rgb, setCharacterSpacing,
  type Color, type PDFFont, type PDFImage, type PDFPage,
} from "pdf-lib";
import type { DatiFatturazione, Fattura, ModelloFattura, RigaRicevuta } from "./tipi";

/* =============================================================
   La ricevuta Apex Media in PDF, uguale a quelle già date ai
   clienti: logo tondo, oggetto e totale in alto, chi la emette e
   a chi è intestata, le voci, il totale giallo, come pagare e le
   firme. Font Space Grotesk e Inter, firme scritte a mano.
   Misure in punti dall'alto della pagina (A4 = 595 × 842).
   ============================================================= */

const W = 595.28, H = 841.89, SX = 43, DX = 552, LARGO = DX - SX;
const hex = (h: string): Color => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
const C = {
  viola: hex("#5b2eff"), ink: hex("#17161f"), testo: hex("#2a2934"), grigio: hex("#6d6c78"), chiaro: hex("#97969f"),
  linea: hex("#e7e3f3"), lineaCrema: hex("#efe3c2"), bianco: hex("#ffffff"),
  lavA: hex("#f1edff"), lavB: hex("#f7f5ff"), lavBordo: hex("#ddd3ff"), lavFondo: hex("#b9a7ff"),
  cremaA: hex("#fffdf7"), cremaB: hex("#fff3d6"), cremaBordo: hex("#f2dfa9"), cremaFondo: hex("#e8c96b"),
  oroA: hex("#fff2bd"), oroB: hex("#fde58a"), oroBordo: hex("#eccb5c"), oroFondo: hex("#d9b23a"),
  firma1: hex("#4a37d6"), firma2: hex("#1f2b6e"), verde: hex("#15905a"), verdeChiaro: hex("#e4f6ec"),
};

const euro = (n: number) => new Intl.NumberFormat("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: "always" }).format(n);
const dataIt = (d: string) => { const [a, m, g] = d.split("-"); return `${g}/${m}/${a}`; };
/** I font hanno quasi tutto, ma emoji e simboli rari no: li togliamo invece di far fallire il PDF. */
const pulito = (s: string) => s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim();
const minuscola = (s: string) => (s && !/^[A-Z]{2}/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

type Font = { r: PDFFont; m: PDFFont; sb: PDFFont; b: PDFFont; g5: PDFFont; g6: PDFFont; g7: PDFFont; f1: PDFFont; f2: PDFFont };
const CARTELLA = path.join(process.cwd(), "src/lib/studio/ricevuta");
let cache: Promise<Record<string, Uint8Array>> | null = null;
function file(): Promise<Record<string, Uint8Array>> {
  cache ??= (async () => {
    const nomi = ["Inter-400", "Inter-500", "Inter-600", "Inter-700", "SpaceGrotesk-500", "SpaceGrotesk-600", "SpaceGrotesk-700", "Firma1", "Firma2"];
    const out: Record<string, Uint8Array> = {};
    await Promise.all([...nomi.map(async (n) => { out[n] = await readFile(path.join(CARTELLA, `${n}.ttf`)); }), (async () => { out.logo = await readFile(path.join(CARTELLA, "logo.png")); })()]);
    return out;
  })().catch((e) => { cache = null; throw e; });
  return cache;
}

/** Divide un testo in righe che stanno nella larghezza. */
function aCapo(t: string, f: PDFFont, size: number, larg: number): string[] {
  const out: string[] = [];
  let r = "";
  for (const p of pulito(t).split(" ")) {
    const prova = r ? `${r} ${p}` : p;
    if (f.widthOfTextAtSize(prova, size) > larg && r) { out.push(r); r = p; } else r = prova;
  }
  if (r) out.push(r);
  return out;
}

class Pagina {
  constructor(readonly p: PDFPage, readonly f: Font) {}

  /** Testo con la base a `y` dall'alto. `sp` = spaziatura tra le lettere. */
  t(s: string, x: number, y: number, o: { f?: PDFFont; size?: number; c?: Color; sp?: number; destra?: boolean; centro?: boolean } = {}) {
    const font = o.f ?? this.f.r, size = o.size ?? 8, sp = o.sp ?? 0, t = pulito(s);
    if (!t) return 0;
    const w = this.larghezza(t, font, size, sp);
    const xx = o.destra ? x - w : o.centro ? x - w / 2 : x;
    if (sp) this.p.pushOperators(setCharacterSpacing(sp));
    this.p.drawText(t, { x: xx, y: H - y, size, font, color: o.c ?? C.ink });
    if (sp) this.p.pushOperators(setCharacterSpacing(0));
    return w;
  }
  larghezza(t: string, font: PDFFont, size: number, sp = 0) { return font.widthOfTextAtSize(pulito(t), size) + sp * Math.max(0, pulito(t).length - 1); }

  /** Percorso di un rettangolo arrotondato (in coordinate PDF). */
  private percorso(x: number, y: number, w: number, h: number, r: number) {
    const b = H - y - h, k = r * 0.5523;
    return [
      moveTo(x + r, b), lineTo(x + w - r, b), appendBezierCurve(x + w - r + k, b, x + w, b + r - k, x + w, b + r),
      lineTo(x + w, b + h - r), appendBezierCurve(x + w, b + h - r + k, x + w - r + k, b + h, x + w - r, b + h),
      lineTo(x + r, b + h), appendBezierCurve(x + r - k, b + h, x, b + h - r + k, x, b + h - r),
      lineTo(x, b + r), appendBezierCurve(x, b + r - k, x + r - k, b, x + r, b), closePath(),
    ];
  }
  private svg(w: number, h: number, r: number) {
    return `M ${r} 0 H ${w - r} Q ${w} 0 ${w} ${r} V ${h - r} Q ${w} ${h} ${w - r} ${h} H ${r} Q 0 ${h} 0 ${h - r} V ${r} Q 0 0 ${r} 0 Z`;
  }

  /** Scheda arrotondata con sfumatura dall'alto in basso, bordo e "fondo" più scuro come nelle ricevute. */
  scheda(x: number, y: number, w: number, h: number, r: number, o: { a: Color; b: Color; bordo?: Color; fondo?: Color; ombra?: boolean; diagonale?: boolean }) {
    if (o.ombra !== false) for (let i = 1; i <= 4; i++) this.p.drawSvgPath(this.svg(w, h, r), { x: x, y: H - y - i * 0.9, color: hex("#6b55c8"), opacity: 0.018 });
    // il "fondo": la scheda poggia su un bordo più scuro, spesso 1.6 pt sotto
    if (o.fondo) this.p.drawSvgPath(this.svg(w, h, r), { x, y: H - y - 1.6, color: o.fondo });
    this.p.pushOperators(pushGraphicsState(), ...this.percorso(x, y, w, h, r), clip(), endPath());
    const passi = 36;
    const [a, b] = [o.a, o.b] as { red: number; green: number; blue: number }[];
    for (let i = 0; i < passi; i++) {
      const k = i / (passi - 1);
      const col = rgb(a.red + (b.red - a.red) * k, a.green + (b.green - a.green) * k, a.blue + (b.blue - a.blue) * k);
      if (o.diagonale) this.p.drawRectangle({ x: x + (w * i) / passi - 1, y: H - y - h, width: w / passi + 2, height: h, color: col });
      else this.p.drawRectangle({ x, y: H - y - (h * (i + 1)) / passi - 0.5, width: w, height: h / passi + 1, color: col });
    }
    this.p.pushOperators(popGraphicsState());
    if (o.bordo) this.p.drawSvgPath(this.svg(w, h, r), { x, y: H - y, borderColor: o.bordo, borderWidth: 0.6 });
  }
  pillola(x: number, y: number, w: number, h: number, o: { fondo?: Color; bordo?: Color } = {}) {
    this.p.drawSvgPath(this.svg(w, h, h / 2), { x, y: H - y - 1, color: hex("#e9e4fb") });
    this.p.drawSvgPath(this.svg(w, h, h / 2), { x, y: H - y, color: o.fondo ?? C.bianco, borderColor: o.bordo ?? hex("#e6e1f6"), borderWidth: 0.5 });
  }
  riquadro(x: number, y: number, w: number, h: number, r: number, o: { fondo?: Color; bordo?: Color; spessore?: number } = {}) {
    this.p.drawSvgPath(this.svg(w, h, r), { x, y: H - y, color: o.fondo, borderColor: o.bordo, borderWidth: o.bordo ? (o.spessore ?? 0.6) : undefined });
  }
  linea(x1: number, x2: number, y: number, c: Color = C.linea, sp = 0.5) {
    this.p.drawLine({ start: { x: x1, y: H - y }, end: { x: x2, y: H - y }, thickness: sp, color: c });
  }
  /** Titoletto di sezione con la riga che prosegue fino al margine ("COSA COMPRENDE ———"). */
  sezione(s: string, y: number) {
    const w = this.t(s, SX, y, { f: this.f.b, size: 5.6, sp: 1.25, c: C.ink });
    this.linea(SX + w + 10, DX, y - 2, hex("#dedbe6"), 0.6);
  }
  logo(img: PDFImage, cx: number, cy: number, r: number) {
    const x = cx - r, y = cy - r;
    this.p.pushOperators(pushGraphicsState(), ...this.percorso(x, y, r * 2, r * 2, r), clip(), endPath());
    this.p.drawImage(img, { x: x - r * 0.02, y: H - y - r * 2.02, width: r * 2.04, height: r * 2.04 });
    this.p.pushOperators(popGraphicsState());
  }
}

export type DatiPdf = { fattura: Fattura; cliente: { nome: string; fatturazione: DatiFatturazione }; modello: ModelloFattura };

export async function pdfFattura({ fattura: f, cliente, modello: m }: DatiPdf): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const b = await file();
  const font = async (n: string) => doc.embedFont(b[n], { subset: true });
  const F: Font = {
    r: await font("Inter-400"), m: await font("Inter-500"), sb: await font("Inter-600"), b: await font("Inter-700"),
    g5: await font("SpaceGrotesk-500"), g6: await font("SpaceGrotesk-600"), g7: await font("SpaceGrotesk-700"),
    f1: await font("Firma1"), f2: await font("Firma2"),
  };
  const logo = await doc.embedPng(b.logo);
  const tipo = m.tipo === "fattura" ? "Fattura" : "Ricevuta";
  const numero = f.numero ?? "";
  const intestatario = cliente.fatturazione.ragioneSociale || cliente.nome;
  doc.setTitle(`${tipo} n. ${numero} — ${intestatario}`);
  doc.setAuthor(m.titolare || m.intestazione || "Apex Media");
  doc.setCreator("Apex Studio");
  const pg = new Pagina(doc.addPage([W, H]), F);
  const P = pg.p;
  P.drawRectangle({ x: 0, y: 0, width: W, height: H, color: C.bianco });

  // le voci: se la ricevuta è vecchia (una riga sola) la ricaviamo da descrizione e importo
  const righe: RigaRicevuta[] = f.righe.length ? f.righe : [{ titolo: f.descrizione, punti: [], importo: f.importo }];
  const imponibile = righe.reduce((t, r) => t + r.importo, 0);
  const conIva = m.tipo === "fattura" && m.regime === "ordinario";
  const iva = conIva ? Math.round(imponibile * (m.aliquota || 0)) / 100 : 0;
  const bollo = m.tipo === "fattura" && m.regime === "forfettario" && m.bolloACliente && imponibile > 77.47 ? 2 : 0;
  const totale = Math.round((imponibile + iva + bollo) * 100) / 100;

  /* ---------- intestazione ---------- */
  pg.logo(logo, 72, 59, 29);
  pg.t((m.intestazione || "Apex Media").toUpperCase(), 117, 57, { f: F.g7, size: 12.6, sp: 3.6 });
  pg.t("PERFORMANCE AGENCY", 117, 70, { f: F.m, size: 5.4, sp: 1.7, c: C.grigio });
  pg.t(tipo, DX, 52, { f: F.g5, size: 25.5, c: C.ink, destra: true });
  // pillole: numero e data (e "pagata" se è già incassata)
  const pill = (label: string, valore: string, xDestra: number, colore?: Color, fondo?: Color) => {
    const wl = pg.larghezza(label, F.m, 5.8), wv = pg.larghezza(valore, F.sb, 6.4);
    const w = wl + wv + 22, x = xDestra - w;
    pg.pillola(x, 68, w, 17.5, { fondo, bordo: fondo ? hex("#bfe6d0") : undefined });
    pg.t(label, x + 10, 79, { f: F.m, size: 5.8, c: colore ?? C.grigio });
    pg.t(valore, x + 10 + wl + 3.5, 79, { f: F.sb, size: 6.4, c: colore ?? C.ink });
    return x;
  };
  let xp = pill("Data", dataIt(f.emessaIl), DX);
  xp = pill("N.", numero || "—", xp - 7);
  if (f.pagataIl) pill("Pagata il", dataIt(f.pagataIl), xp - 7, C.verde, C.verdeChiaro);

  /* ---------- oggetto e totale ---------- */
  const titolo = aCapo(f.descrizione, F.m, 13.2, 255).slice(0, 3);
  const hOgg = Math.max(95, 56 + titolo.length * 17.5 + (f.sottotitolo ? 14 : 0));
  pg.scheda(SX, 104, LARGO, hOgg, 15, { a: C.lavA, b: C.lavB, bordo: C.lavBordo, fondo: C.lavFondo, diagonale: true });
  pg.t("OGGETTO", 65, 124, { f: F.b, size: 5.4, sp: 1.3, c: C.viola });
  titolo.forEach((r, i) => pg.t(r, 65, 144 + i * 17.5, { f: F.m, size: 13.2, c: C.ink }));
  if (f.sottotitolo) pg.t(f.sottotitolo, 65, 144 + titolo.length * 17.5 - 2, { size: 7.4, c: C.grigio });
  const yTot = 104 + hOgg / 2;
  pg.t("TOTALE", 529, yTot - 6, { f: F.b, size: 5.4, sp: 1.3, c: C.viola, destra: true });
  const cifra = euro(totale), sizeT = cifra.length > 9 ? 25 : 30.5;
  const wC = pg.t(cifra, 529, yTot + 26, { f: F.g6, size: sizeT, c: C.ink, destra: true, sp: -0.6 });
  pg.t("€", 529 - wC - 4, yTot + 24, { f: F.g6, size: sizeT * 0.47, c: C.viola, destra: true });

  /* ---------- chi la emette e a chi è intestata ---------- */
  let y = 104 + hOgg + 17;
  const sede = [cliente.fatturazione.indirizzo, [cliente.fatturazione.cap, cliente.fatturazione.citta].filter(Boolean).join(" ") + (cliente.fatturazione.provincia ? ` (${cliente.fatturazione.provincia.toUpperCase()})` : "")].map((s) => (s ?? "").trim()).filter(Boolean);
  const emittente: [string, string[]][] = [
    ...(m.piva ? [["P. IVA", [m.piva]] as [string, string[]]] : []),
    ["COD. FISCALE", [m.cf]], ["RESIDENZA", m.indirizzo.split(/\n|,\s*(?=\d{5}|[A-Z][a-z]+ \()/).map((s) => s.trim()).filter(Boolean)],
    ["TELEFONO", [m.telefono]], ["EMAIL", [m.email]],
  ];
  const destinatario: [string, string[]][] = [
    ["P. IVA / C.F.", [cliente.fatturazione.piva || cliente.fatturazione.cf || ""]], ["SEDE", sede],
    [cliente.fatturazione.pec ? "PEC" : "EMAIL", [cliente.fatturazione.pec || cliente.fatturazione.email || ""]],
    ...(cliente.fatturazione.sdi ? [["COD. SDI", [cliente.fatturazione.sdi]] as [string, string[]]] : []),
    ["ATTIVITÀ", [cliente.nome]],
  ];
  const altezzaRighe = (rr: [string, string[]][]) => rr.reduce((t, [, v]) => t + 9 + Math.max(1, v.length) * 11, 0);
  const hSchede = Math.max(altezzaRighe(emittente), altezzaRighe(destinatario)) + 50;
  const colonna = (x: number, w: number, label: string, nome: string, rr: [string, string[]][], xv: number) => {
    pg.scheda(x, y, w, hSchede, 13, { a: C.cremaA, b: C.cremaB, bordo: C.cremaBordo, fondo: C.cremaFondo });
    pg.t(label, x + 16, y + 17, { f: F.b, size: 5.2, sp: 1.25, c: C.viola });
    pg.t(nome, x + 16, y + 33, { f: F.sb, size: 11.2, c: C.ink });
    let yy = y + 46;
    for (const [k, v] of rr) {
      pg.linea(x + 16, x + w - 16, yy, C.lineaCrema);
      yy += 13;
      pg.t(k, x + 16, yy, { f: F.m, size: 5, sp: 0.9, c: C.chiaro });
      (v.length ? v : [""]).forEach((r, i) => pg.t(r || "—", xv, yy + i * 11, { size: 7.3, c: C.testo }));
      yy += (Math.max(1, v.length) - 1) * 11 + 7 + 1;
    }
  };
  colonna(SX, 249, `${tipo.toUpperCase()} EMESSA DA`, m.titolare || m.intestazione, emittente, 130);
  colonna(305, DX - 305, "INTESTATA A", intestatario, destinatario, 391);
  y += hSchede + 21;

  /* ---------- cosa comprende ---------- */
  pg.sezione("COSA COMPRENDE", y);
  y += 12;
  // sotto le voci servono totale (65), come pagare (143) e firme (66): le voci si stringono per stare in una pagina
  const finoA = 797 - 274;
  const alt = (quanti: number, minimo: number) => (r: RigaRicevuta) => Math.max(minimo, 28 + Math.min(r.punti.length, quanti) * 11.5);
  const somma = (fn: (r: RigaRicevuta) => number) => righe.reduce((t, r) => t + fn(r) + 9, 0);
  const [quanti, minimo] = ([[3, 45], [2, 40], [1, 36], [0, 30]] as const).find(([q, m]) => y + somma(alt(q, m)) <= finoA) ?? [0, 30];
  righe.forEach((r, i) => {
    const punti = r.punti.slice(0, quanti);
    const h = alt(quanti, minimo)(r);
    pg.scheda(SX, y, LARGO, h, 12, { a: C.cremaA, b: C.cremaB, bordo: C.cremaBordo, fondo: C.cremaFondo });
    const yc = y + h / 2;
    pg.riquadro(57, yc - 14, 27, 27, 7, { fondo: hex("#fff8e4"), bordo: C.cremaBordo });
    pg.t(String(i + 1), 70.5, yc + 3, { f: F.sb, size: 8.4, c: C.ink, centro: true });
    const tY = punti.length ? y + 17 : yc + 3.5;
    pg.t(aCapo(r.titolo, F.sb, 10, 320)[0] ?? "", 94, tY, { f: F.sb, size: 10, c: C.ink });
    punti.forEach((p, k) => {
      const py = tY + 13 + k * 11.5;
      P.drawCircle({ x: 99.5, y: H - py + 2.3, size: 1.6, color: C.viola });
      pg.t(aCapo(p, F.r, 7.1, 330)[0] ?? "", 105, py, { size: 7.1, c: C.testo });
    });
    const prezzo = `€ ${euro(r.importo)}`, wp = pg.larghezza(prezzo, F.b, 10.4) + 24;
    pg.riquadro(DX - 15 - wp, yc - 13, wp, 26, 8, { fondo: hex("#fff6db"), bordo: hex("#f5e3ad") });
    pg.t(prezzo, DX - 27, yc + 3.6, { f: F.b, size: 10.4, c: C.ink, destra: true });
    y += h + 9;
  });

  /* ---------- totale ---------- */
  y += 2;
  pg.scheda(SX, y, LARGO, 45, 12, { a: C.oroA, b: C.oroB, bordo: C.oroBordo, fondo: C.oroFondo });
  pg.t("TOTALE", 60, y + 17, { f: F.b, size: 6.2, sp: 1.3, c: C.ink });
  const dettaglio = [
    ...righe.map((r, i) => `${i ? minuscola(r.titolo) : r.titolo} € ${euro(r.importo)}`),
    ...(conIva ? [`IVA ${m.aliquota}% € ${euro(iva)}`] : []), ...(bollo ? [`bollo € ${euro(bollo)}`] : []),
  ].join(" + ");
  pg.t(aCapo(dettaglio, F.r, 6.8, 330)[0] ?? "", 60, y + 30, { size: 6.8, c: C.testo });
  pg.t(`€ ${euro(totale)}`, 537, y + 29, { f: F.g7, size: 19.5, c: C.ink, destra: true, sp: -0.2 });
  y += 45 + 18;

  /* ---------- come pagare ---------- */
  pg.sezione("COME PAGARE", y);
  y += 13;
  pg.scheda(SX, y, LARGO, 113, 14, { a: C.lavA, b: C.lavB, bordo: C.lavBordo, fondo: C.lavFondo, diagonale: true });
  pg.t("SCEGLI UNA MODALITÀ", 59, y + 14, { f: F.b, size: 5.2, sp: 1.25, c: C.viola });
  const opzioni: [string, string, number, number][] = [["Contanti", "Tutto alla consegna", 60, 130], ["Bonifico", "Tutto sul conto qui sotto", 199, 131], ["Parte e parte", "", 339, 197]];
  for (const [nome, sotto, x, w] of opzioni) {
    pg.riquadro(x, y + 26, w, 37.5, 8, { fondo: hex("#f9f8ff"), bordo: hex("#dcd5f7") });
    pg.riquadro(x + 8.5, y + 35.5, 10.5, 10.5, 2.4, { fondo: C.bianco, bordo: hex("#a9a3c4"), spessore: 0.8 });
    pg.t(nome, x + 27, y + 38.5, { f: F.sb, size: 8, c: C.ink });
    if (sotto) pg.t(sotto, x + 27, y + 48.5, { size: 6.1, c: C.grigio });
    else {
      pg.t("Contanti €", x + 27, y + 48.5, { size: 6.1, c: C.grigio });
      pg.linea(x + 61, x + 98, y + 49, hex("#8f8aa8"), 0.5);
      pg.t("· bonifico €", x + 101, y + 48.5, { size: 6.1, c: C.grigio });
      pg.linea(x + 139, x + 178, y + 49, hex("#8f8aa8"), 0.5);
    }
  }
  pg.linea(59, 536, y + 72.5, hex("#dcd5f3"), 0.5);
  const causale = `${tipo} n. ${numero} · ${righe.map((r) => minuscola(r.titolo)).join(" e ")}`;
  const campiPag: [string, string, number, number][] = [["INTESTATARIO", m.intestatarioConto || m.titolare, 59, 130], ["IBAN", m.iban, 198, 175], ["CAUSALE", causale, 380, 156]];
  for (const [k, v, x, larg] of campiPag) {
    pg.t(k, x, y + 85, { f: F.m, size: 5, sp: 0.9, c: C.chiaro });
    aCapo(v || "—", F.m, 7.3, larg).slice(0, 2).forEach((r, i) => pg.t(r, x, y + 97 + i * 9.5, { f: F.m, size: 7.3, c: C.ink }));
  }
  y += 113 + 17;

  /* ---------- firme e dicitura ---------- */
  const firme = m.firme.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 2);
  const yFirme = Math.max(y, 718);
  if (firme.length) {
    const wF = firme.length === 1 ? 160 : DX - 235;
    const xF = DX - wF;
    pg.scheda(xF, yFirme, wF, 66, 12, { a: C.cremaA, b: C.cremaB, bordo: C.cremaBordo, fondo: C.cremaFondo });
    pg.t("FIRME", xF + 13, yFirme + 14, { f: F.b, size: 5.2, sp: 1.25, c: C.viola });
    firme.forEach((n, i) => {
      const x = xF + 13 + i * 105;
      pg.t(n, x, yFirme + 38, { f: i ? F.f2 : F.f1, size: i ? 19 : 16.5, c: i ? C.firma2 : C.firma1 });
      if (!i) P.drawLine({ start: { x: x + 2, y: H - yFirme - 43 }, end: { x: x + 80, y: H - yFirme - 41.5 }, thickness: 0.6, color: C.firma1, opacity: 0.55 });
      pg.t(n.toUpperCase(), x, yFirme + 55, { f: F.m, size: 5, sp: 0.9, c: C.grigio });
    });
  }
  const note = [m.dicitura, ...(bollo ? ["Imposta di bollo assolta sull'originale."] : [])].filter(Boolean);
  note.forEach((n, i) => aCapo(n, F.r, 6.2, firme.length ? 180 : LARGO).forEach((r, k) => pg.t(r, SX, yFirme + 60 - (note.length - 1 - i) * 9 + k * 8, { size: 6.2, c: C.grigio })));

  /* ---------- piè di pagina ---------- */
  pg.linea(SX, DX, 805, hex("#e4e2ea"), 0.6);
  pg.t(`${(m.intestazione || "Apex Media").toUpperCase()}${m.citta ? ` · ${m.citta.toUpperCase()}` : ""}`, SX, 816, { f: F.m, size: 5.2, sp: 1.1, c: C.chiaro });
  pg.t(`${tipo.toUpperCase()} N. ${numero}`, DX, 816, { f: F.m, size: 5.2, sp: 1.1, c: C.chiaro, destra: true });

  return doc.save();
}

/** Nome del file: "Ricevuta_33_Bagnarino.pdf". */
export function nomeFile(numero: string | null, cliente: string, tipo: "ricevuta" | "fattura" = "ricevuta"): string {
  const n = (numero ?? "").replace(/\//g, "-");
  const c = cliente.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/s\.?r\.?l\.?|s\.?p\.?a\.?|s\.?n\.?c\.?|s\.?a\.?s\.?/gi, "").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_|_$/g, "").split("_")[0] || "Cliente";
  return `${tipo === "fattura" ? "Fattura" : "Ricevuta"}_${n || "bozza"}_${c}.pdf`;
}
