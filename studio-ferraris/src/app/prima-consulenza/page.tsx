import type { Metadata } from "next";
import { AVVOCATI, type IdAvvocato } from "@data/avvocati";
import { CONSULENZA, INDICE, STUDIO } from "@data/studio";
import { Articolo } from "@/components/Articolo";
import { Percorso } from "@/components/Percorso";
import { Foto } from "@/components/Foto";
import { Colophon } from "@/components/Colophon";

export const metadata: Metadata = {
  title: "Prima consulenza",
  description: `Tre domande per trovare l'avvocato giusto, poi scegli giorno e ora. ${CONSULENZA.minuti} minuti, ${CONSULENZA.prezzo} €, in studio ad Alessandria o in videochiamata.`,
  alternates: { canonical: "/prima-consulenza" },
};

export default async function PrimaConsulenza({ searchParams }: { searchParams: Promise<{ avvocato?: string }> }) {
  const { avvocato } = await searchParams;
  const scelto = AVVOCATI.find((a) => a.id === avvocato)?.id as IdAvvocato | undefined;
  const a = scelto ? AVVOCATI.find((x) => x.id === scelto)! : null;
  return (
    <main className="secondaria">
      <Articolo
        art={INDICE[5]}
        titolo={a ? `Prenota con ${a.genere === "f" ? "l'avvocata" : "l'avvocato"} ${a.nome}` : "Di cosa hai bisogno?"}
        rubrica={a ? `${a.materie}. Riceve ${a.ricevimento.toLowerCase()}.` : "Tre domande, poi scegli giorno e ora."}
      >
        <div className="consulenza">
          <Percorso key={scelto ?? "percorso"} avvocatoIniziale={scelto} />
        </div>
        <div className="tavola tavola--destra" style={{ marginTop: 96 }}>
          <Foto
            nome="ingresso"
            alt="L'ingresso dello studio: una porta di legno a due battenti socchiusa, due sedie d'attesa e un attaccapanni"
            sizes="(max-width: 1099px) 100vw, 64vw"
            didascalia={`Tav. V — L'ingresso, ${STUDIO.via}. ${STUDIO.piano}.`}
          />
        </div>
      </Articolo>
      <Colophon />
    </main>
  );
}
