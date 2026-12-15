import { Planimetria } from "@/components/ui/Planimetria";

/** Loader: una planimetria che si disegna. Il testo dice cosa sta succedendo. */
export function Caricamento({ testo = "Apro l'archivio dell'agenzia…" }: { testo?: string }) {
  return (
    <div className="grid min-h-[60dvh] place-items-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <Planimetria seme="loader" locali={4} mq={110} bagni={2} etichette={false} animata className="w-48" />
        <p className="text-sm text-carbone-2">{testo}</p>
      </div>
    </div>
  );
}
