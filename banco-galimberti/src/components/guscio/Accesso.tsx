"use client";

/* eslint-disable @next/next/no-img-element -- ritagli già in WebP alla misura giusta, posizionati col CSS */
import { ArrowRight } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useAvvio } from "@/components/guscio/Avvio";
import { prezzoEtichetta } from "@/components/cassa/PesoModale";
import { Logotipo } from "@/components/ui/Logo";
import { CATALOGO } from "@/data/catalogo";
import { useBanco } from "@/lib/store";
import type { Ruolo } from "@/lib/tipi";

// Il cartellino mostra il prezzo vero del catalogo: se cambia lì, cambia anche qui.
const VOCI = (["salumeria", "formaggi"] as const).flatMap((reparto) => CATALOGO[reparto].map(([nome, unita, prezzo]) => ({ nome, unita, prezzo, reparto })));
function Cartellino({ nome, breve, className }: { nome: string; breve: string; className: string }) {
  const a = VOCI.find((x) => x.nome.startsWith(nome));
  if (!a) return null;
  const p = prezzoEtichetta(a);
  return (
    <p className={`cartellino ${className}`}>
      {breve}
      <b>{p.valore} {p.unita}</b>
    </p>
  );
}

const CIBI = [
  { f: "mortadella", w: 1416, h: 1076 },
  { f: "olive", w: 941, h: 941 },
  { f: "erborinato", w: 1176, h: 1180 },
  { f: "grana", w: 1298, h: 1277 },
  { f: "crudo", w: 1534, h: 1029 },
];

export function Accesso() {
  useAvvio();
  const router = useRouter();
  const entra = (r: Ruolo) => {
    useBanco.getState().entra(r);
    router.push("/cassa");
  };
  return (
    <main className="tagliere">
      {CIBI.map(({ f, w, h }) => (
        <img key={f} src={`/ritagli/${f}.webp`} width={w} height={h} alt="" className={`cibo cibo-${f}`} fetchPriority={f === "crudo" ? "high" : "auto"} />
      ))}
      <div aria-hidden>
        <Cartellino nome="Prosciutto crudo" breve="Crudo di Parma" className="cart-crudo" />
        <Cartellino nome="Mortadella" breve="Mortadella" className="cart-mortadella" />
        <Cartellino nome="Parmigiano" breve="Parmigiano" className="cart-grana" />
      </div>

      <div className="ingresso">
        <div className="text-inchiostro"><Logotipo sotto={false} /></div>
        <h1>Il banco di Bottega Galimberti</h1>
        <p className="ingresso-testo">Cassa, fatture e conti della gastronomia di via dei Guasco ad Alessandria, in un solo posto.</p>
        <div className="ingresso-tasti">
          <button onClick={() => entra("titolare")} className="flex min-h-[68px] items-center justify-between gap-4 rounded-m bg-bordeaux px-6 text-left text-[19px] font-bold text-bianco transition-colors hover:bg-bordeaux-scuro active:translate-y-px">
            Entra come titolare <ArrowRight size={24} weight="bold" aria-hidden />
          </button>
          <button onClick={() => entra("commessa")} className="min-h-[52px] rounded-m bg-bianco px-6 text-left text-[16px] font-semibold text-inchiostro ring-2 ring-inset ring-inchiostro transition-colors hover:bg-inchiostro-velo active:translate-y-px">
            Entra come commessa: solo la cassa
          </button>
        </div>
        <p className="ingresso-avviso">
          <strong>Demo con dati inventati: nessun documento ha valore fiscale.</strong> Niente password, niente invii allo SdI. Realizzata da{" "}
          <a href="https://infoapex.eu" target="_blank" rel="noopener" className="underline underline-offset-2">Apex Media</a>.
        </p>
      </div>
    </main>
  );
}
