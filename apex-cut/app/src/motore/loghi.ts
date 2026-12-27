// Copia nella cartella dell'app un logo scelto da Alex e ne legge le misure. Il file non viene mai modificato.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { misuraSvg, type Logo } from "../agente/loghi";
import { ErroreMedia, leggi } from "./media";

const MASSIMO = 8 * 1024 * 1024;

export async function copiaLogo(cartella: string, origine: string): Promise<Logo> {
  const est = path.extname(origine).toLowerCase();
  if (est !== ".svg" && est !== ".png") throw new ErroreMedia("Un logo deve essere un file SVG o PNG.", "Chiedi al cliente il file ufficiale in SVG (meglio) o PNG con fondo trasparente.");
  let dati: Buffer;
  try { dati = fs.readFileSync(origine); } catch { throw new ErroreMedia("Non riesco a leggere questo file.", "Controlla che esista ancora e riprova."); }
  if (dati.length === 0 || dati.length > MASSIMO) throw new ErroreMedia("Questo file è vuoto o troppo pesante per un logo (massimo 8 MB).", "Usa il file ufficiale del logo, non una foto.");
  let misura: { larghezza: number; altezza: number } | null;
  if (est === ".svg") {
    misura = misuraSvg(dati.toString("utf8"));
    if (!misura) throw new ErroreMedia("Questo SVG non dichiara le sue misure (né width e height, né viewBox).", "Riesportalo dal programma di grafica oppure usa il PNG.");
  } else {
    const info = await leggi(origine);
    if (info.tipo !== "immagine" || info.larghezza < 1 || info.altezza < 1) throw new ErroreMedia("Questo PNG non si apre come immagine.", "Usa il file ufficiale del logo.");
    misura = { larghezza: info.larghezza, altezza: info.altezza };
  }
  const id = `l${crypto.createHash("sha1").update(dati).digest("hex").slice(0, 10)}`;
  const file = `${id}${est}`;
  fs.mkdirSync(cartella, { recursive: true });
  const dest = path.join(cartella, file);
  if (!fs.existsSync(dest)) fs.writeFileSync(dest, dati);
  const nome = path.basename(origine, path.extname(origine)).replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Logo";
  return { id, nome, file, motivo: "", ...misura };
}
