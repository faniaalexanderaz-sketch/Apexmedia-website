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
