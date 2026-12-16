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
import fAgrumi from "@/assets/famiglia-agrumi.webp";
import fErbe from "@/assets/famiglia-erbe.webp";
import fSpezie from "@/assets/famiglia-spezie.webp";
import fFiori from "@/assets/famiglia-fiori.webp";
import fLegni from "@/assets/famiglia-legni.webp";
import fResine from "@/assets/famiglia-resine.webp";
import fMuschi from "@/assets/famiglia-muschi.webp";
import fMinerali from "@/assets/famiglia-minerali.webp";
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

// I flaconi bassi e larghi (Cittadella, Feltro) si mostrano più piccoli: tutti alla stessa scala "reale".
export function altezzaFlacone(img: StaticImageData): number {
  const r = img.width / img.height;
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
