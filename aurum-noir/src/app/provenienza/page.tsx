import type { Metadata } from "next";
import { ORIGINI } from "@/lib/origini";
import { Chiusura, Prosa, Testata } from "@/components/pagina/Pagina";
import { Produttori } from "@/components/Produttori";

export const metadata: Metadata = {
  title: "Provenienza e tracciabilità: codice CITES, lotto, origine",
  description: "Da dove arriva ogni prodotto e come verificarlo: codice CITES sul caviale, razza e alimentazione del jamón ibérico, DOP e stagionature, lotto su ogni confezione.",
  alternates: { canonical: "/provenienza" },
};

export default function Pagina() {
  return (
    <>
      <Testata voci={[{ nome: "Provenienza", href: "/provenienza" }]} etichetta="Provenienza e tracciabilità" titolo={<>Ogni prodotto ha un <em>indirizzo</em>.</>} testo="Origine, lotto e codici di controllo sono scritti su ogni scheda e su ogni confezione. Puoi verificarli prima di comprare." />
      <Produttori origini={ORIGINI} />
      <section className="wrap grid gap-14 py-24 lg:grid-cols-12">
        <h2 className="titolo text-[clamp(2.4rem,4.4vw,4rem)] lg:col-span-5">
          Come si <em>verifica</em>
        </h2>
        <div className="lg:col-span-7">
          <Prosa
            blocchi={[
              {
                sotto: "Caviale: il codice CITES",
                testo: [
                  "Tutto il caviale è d'allevamento. Ogni latta porta il codice CITES con specie, origine (C = allevamento), paese, anno, stabilimento e lotto. Lo trovi anche nella scheda prodotto, sotto \"Tracciabilità\".",
                ],
              },
              {
                sotto: "Ibérico: razza e alimentazione",
                testo: [
                  "L'etichetta nera (norma di qualità spagnola) indica il 100% di razza ibérica e l'alimentazione a ghianda in montanera. La fascetta numerata sulla coscia identifica il singolo capo.",
                ],
              },
              {
                sotto: "Eccellenze: DOP e stagionatura",
                testo: [
                  "Culatello di Zibello, Parmigiano Reggiano e Aceto Balsamico Tradizionale sono Denominazioni d'Origine Protetta: il consorzio controlla zona, metodo e stagionatura dichiarata.",
                ],
              },
              {
                sotto: "Informazioni obbligatorie",
                testo: [
                  "Su ogni scheda trovi denominazione, ingredienti, allergeni, peso netto, modalità di conservazione, origine e operatore responsabile, come previsto dal Reg. UE 1169/2011.",
                ],
              },
            ]}
          />
        </div>
      </section>
      <Chiusura titolo={<>Origine verificata, <em>prezzo chiaro</em>.</>} cta="Entra in boutique" href="/boutique" />
    </>
  );
}
