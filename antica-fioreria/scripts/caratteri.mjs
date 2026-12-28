// Scarica Boska e Switzer da Fontshare e li mette in public/caratteri/.
// Gira a ogni build (vedi vercel.json). I file NON stanno nel repository: la licenza
// Fontshare (ITF Free Font License 2.0) permette di ospitarli sul proprio sito ma non di
// ridistribuirli in un repository pubblico, né di modificarli (niente subset, niente conversioni).
// Il browser dei clienti li riceve solo dal nostro dominio: nessuna chiamata a server esterni.
import { mkdir, writeFile, access } from 'node:fs/promises';
import { inflateRawSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const USCITA = join(QUI, '..', 'public', 'caratteri');

const FAMIGLIE = [
  { pacchetto: 'boska', file: { 'Boska-Medium.woff2': 'boska-medium.woff2' } },
  { pacchetto: 'switzer', file: { 'Switzer-Regular.woff2': 'switzer-regular.woff2', 'Switzer-Medium.woff2': 'switzer-medium.woff2' } },
];

// Impronte dei file ufficiali scaricati il 28/12/2026: se Fontshare li aggiorna il build
// avvisa (le misure del carattere di riserva in css/base.css vanno ricontrollate).
const IMPRONTE = {
  'boska-medium.woff2': 'a9e390c3084d65f39c102889ecf80ed4c6637f2a37838d3cf30f3b7f87a7a7fa',
  'switzer-regular.woff2': 'aefa3d21af6adb6dd53246ff86e1d8e7eaf36a8d792dd59136cced309e3c8862',
  'switzer-medium.woff2': '2ea341e35c0d0d00c13adec869b573297d25326140ca40fbe354a9bee468808e',
};

function leggiZip(buf) {
  // cerca la "fine della directory centrale" e scorre le voci
  let fine = buf.length - 22;
  while (fine >= 0 && buf.readUInt32LE(fine) !== 0x06054b50) fine--;
  if (fine < 0) throw new Error('archivio non valido');
  const voci = buf.readUInt16LE(fine + 10);
  let p = buf.readUInt32LE(fine + 16);
  const elenco = new Map();
  for (let i = 0; i < voci; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('directory non valida');
    const metodo = buf.readUInt16LE(p + 10);
    const compresso = buf.readUInt32LE(p + 20);
    const lungNome = buf.readUInt16LE(p + 28);
    const lungExtra = buf.readUInt16LE(p + 30);
    const lungCommento = buf.readUInt16LE(p + 32);
    const inizio = buf.readUInt32LE(p + 42);
    const nome = buf.toString('utf8', p + 46, p + 46 + lungNome);
    elenco.set(nome, { metodo, compresso, inizio });
    p += 46 + lungNome + lungExtra + lungCommento;
  }
  return (finale) => {
    for (const [nome, v] of elenco) {
      if (!nome.includes('/WEB/fonts/') || !nome.endsWith('/' + finale)) continue;
      const dati = v.inizio + 30 + buf.readUInt16LE(v.inizio + 26) + buf.readUInt16LE(v.inizio + 28);
      const grezzo = buf.subarray(dati, dati + v.compresso);
      return v.metodo === 0 ? Buffer.from(grezzo) : inflateRawSync(grezzo);
    }
    throw new Error('nel pacchetto manca ' + finale);
  };
}

async function esiste(percorso) {
  try { await access(percorso); return true; } catch { return false; }
}

async function scarica(pacchetto, tentativi = 4) {
  const indirizzo = `https://api.fontshare.com/v2/fonts/download/${pacchetto}`;
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(indirizzo);
      if (!r.ok) throw new Error('risposta ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (errore) {
      if (n >= tentativi) throw new Error(`Fontshare non risponde per "${pacchetto}": ${errore.message}`);
      await new Promise((ok) => setTimeout(ok, 1500 * n));
    }
  }
}

await mkdir(USCITA, { recursive: true });
for (const famiglia of FAMIGLIE) {
  const destinazioni = Object.values(famiglia.file).map((f) => join(USCITA, f));
  if ((await Promise.all(destinazioni.map(esiste))).every(Boolean)) {
    console.log(`caratteri: ${famiglia.pacchetto} già presente`);
    continue;
  }
  const estrai = leggiZip(await scarica(famiglia.pacchetto));
  for (const [origine, destinazione] of Object.entries(famiglia.file)) {
    const dati = estrai(origine);
    const impronta = createHash('sha256').update(dati).digest('hex');
    if (IMPRONTE[destinazione] && IMPRONTE[destinazione] !== impronta) {
      console.warn(`caratteri: ${destinazione} è cambiato su Fontshare (impronta ${impronta}). Ricontrolla il carattere di riserva.`);
    }
    await writeFile(join(USCITA, destinazione), dati);
    console.log(`caratteri: ${destinazione} (${dati.length} byte)`);
  }
}
