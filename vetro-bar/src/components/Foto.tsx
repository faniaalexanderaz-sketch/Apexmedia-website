import Image from "next/image";
import type { FotoDoppia } from "@data/foto";

/** Due foto, una per anima: il CSS mostra quella giusta. La grana da pellicola è sopra, in CSS. */
export function FotoDoppia({ foto, sizes, className = "" }: { foto: FotoDoppia; sizes: string; className?: string }) {
  return (
    <div className={`foto ${className}`}>
      <Image className="g" src={foto.giorno.src} alt={foto.giorno.alt} fill sizes={sizes} quality={70} />
      <Image className="n" src={foto.notte.src} alt={foto.notte.alt} fill sizes={sizes} quality={70} />
    </div>
  );
}
