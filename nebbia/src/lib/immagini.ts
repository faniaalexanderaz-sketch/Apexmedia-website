import type { StaticImageData } from "next/image";
import cittadella from "@/assets/flacone-cittadella.webp";
import argine from "@/assets/flacone-argine.webp";
import feltro from "@/assets/flacone-feltro.webp";
import sabato from "@/assets/flacone-sabato.webp";
import primaNebbia from "@/assets/flacone-prima-nebbia.webp";
import brina from "@/assets/flacone-brina.webp";
import filari from "@/assets/pianura-filari.webp";
import pArgine from "@/assets/pianura-argine.webp";
import strada from "@/assets/pianura-strada.webp";
import mani from "@/assets/mani.webp";
import bottega from "@/assets/bottega.webp";
import materie from "@/assets/materie.webp";
import bChiaro from "@/assets/boccetta-chiaro.webp";
import bOro from "@/assets/boccetta-oro.webp";
import bAmbra from "@/assets/boccetta-ambra.webp";
import bVerde from "@/assets/boccetta-verde.webp";
import bScuro from "@/assets/boccetta-scuro.webp";
import bLatte from "@/assets/boccetta-latte.webp";
import oCittadella from "@/assets/ombra-cittadella.webp";
import oArgine from "@/assets/ombra-argine.webp";
import oFeltro from "@/assets/ombra-feltro.webp";
import oSabato from "@/assets/ombra-sabato.webp";
import oPrimaNebbia from "@/assets/ombra-prima-nebbia.webp";
import oBrina from "@/assets/ombra-brina.webp";
import rIris from "@/assets/ritaglio-iris.webp";
import rPera from "@/assets/ritaglio-pera-acerba.webp";
import rIncenso from "@/assets/ritaglio-incenso.webp";
import rPepe from "@/assets/ritaglio-pepe-nero.webp";
import rVetiver from "@/assets/ritaglio-vetiver.webp";
import rQuercia from "@/assets/ritaglio-muschio-quercia.webp";
import rTabacco from "@/assets/ritaglio-tabacco.webp";
import rTonka from "@/assets/ritaglio-tonka.webp";
import rArancia from "@/assets/ritaglio-buccia-arancia.webp";
import rBasilico from "@/assets/ritaglio-basilico.webp";
import rGinepro from "@/assets/ritaglio-ginepro.webp";
import rFioriArancio from "@/assets/ritaglio-fiori-arancio.webp";
import fAgrumi from "@/assets/famiglia-agrumi.webp";
import fErbe from "@/assets/famiglia-erbe.webp";
import fSpezie from "@/assets/famiglia-spezie.webp";
import fFiori from "@/assets/famiglia-fiori.webp";
import fLegni from "@/assets/famiglia-legni.webp";
import fResine from "@/assets/famiglia-resine.webp";
import fMuschi from "@/assets/famiglia-muschi.webp";
import fMinerali from "@/assets/famiglia-minerali.webp";
import { MISURE } from "./ritagli-misure";
import type { Famiglia, Liquido } from "@data/materie";

export const FLACONI: Record<string, StaticImageData> = {
  "prima-nebbia": primaNebbia,
  cittadella,
  argine,
  feltro,
  sabato,
  brina,
};

export const FOTO = { filari, argine: pArgine, strada, mani, bottega, materie };

// L'ombra di ogni flacone: la sua sagoma ribaltata e sfumata, che il CSS stende sul banco
// (inclinazione e lunghezza cambiano con la luce del profumo acceso).
export const OMBRE: Record<string, StaticImageData> = {
  "prima-nebbia": oPrimaNebbia,
  cittadella: oCittadella,
  argine: oArgine,
  feltro: oFeltro,
  sabato: oSabato,
  brina: oBrina,
};

// Le materie prime ritagliate (id uguali a quelli di data/materie.ts). ox = quanta parte della
// larghezza della foto è occupata dall'oggetto (il resto è l'ombra lunga), forma = larghezza / altezza dell'oggetto.
const FILE_RITAGLI: Record<string, StaticImageData> = {
  iris: rIris,
  "pera-acerba": rPera,
  incenso: rIncenso,
  "pepe-nero": rPepe,
  vetiver: rVetiver,
  "muschio-quercia": rQuercia,
  tabacco: rTabacco,
  tonka: rTonka,
  "buccia-arancia": rArancia,
  basilico: rBasilico,
  ginepro: rGinepro,
  "fiori-arancio": rFioriArancio,
};
export const RITAGLI: Record<string, { src: StaticImageData; ox: number; forma: number }> = Object.fromEntries(
  Object.entries(FILE_RITAGLI).map(([id, src]) => [id, { src, ...MISURE[id] }]),
);

// Le due materie che si vedono accanto a ogni profumo (sul banco e nella formula): sono tutte nella sua formula.
export const SIMBOLI: Record<string, [string, string]> = {
  "prima-nebbia": ["pera-acerba", "iris"],
  cittadella: ["incenso", "pepe-nero"],
  argine: ["vetiver", "muschio-quercia"],
  feltro: ["tabacco", "tonka"],
  sabato: ["buccia-arancia", "basilico"],
  brina: ["ginepro", "fiori-arancio"],
};

// I flaconi bassi e larghi (Cittadella, Feltro) si mostrano più piccoli: tutti alla stessa scala "reale".
// In primo piano (telefono) la differenza è più morbida, così anche quelli bassi restano grandi.
export function altezzaFlacone(img: StaticImageData, primoPiano = false): number {
  const r = img.width / img.height;
  if (primoPiano) return r > 0.8 ? 0.66 : r > 0.5 ? 0.9 : 1;
  return r > 0.8 ? 0.6 : r > 0.5 ? 0.82 : 1;
}

export const BOCCETTE: Record<Liquido, StaticImageData> = {
  chiaro: bChiaro,
  oro: bOro,
  ambra: bAmbra,
  verde: bVerde,
  scuro: bScuro,
  latte: bLatte,
};

// Dove non c'è il ritaglio (36 materie su 48) il cartellino mostra la foto della famiglia.
export const FOTO_FAMIGLIE: Record<Famiglia, StaticImageData> = {
  agrumi: fAgrumi,
  erbe: fErbe,
  spezie: fSpezie,
  fiori: fFiori,
  legni: fLegni,
  resine: fResine,
  muschi: fMuschi,
  minerali: fMinerali,
};
