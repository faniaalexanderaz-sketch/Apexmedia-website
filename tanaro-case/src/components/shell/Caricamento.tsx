import Image from "next/image";

/** Caricamento: il mazzo di chiavi dell'agenzia che dondola. Il testo dice cosa sta succedendo. */
export function Caricamento({ testo = "Apro l'archivio dell'agenzia…" }: { testo?: string }) {
  return (
    <div className="grid min-h-[70dvh] place-items-center px-6" role="status">
      <div className="flex flex-col items-center gap-5">
        <Image src="/ritagli/mazzo.webp" alt="" width={1000} height={769} unoptimized priority className="mazzo ombra-ritaglio h-auto w-44" />
        <p className="text-base font-medium text-carbone">{testo}</p>
      </div>
    </div>
  );
}
