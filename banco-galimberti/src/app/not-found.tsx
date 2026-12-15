import Link from "next/link";
import { Marchio } from "@/components/ui/Logo";

export default function NonTrovata() {
  return (
    <main className="grid min-h-dvh place-items-center bg-carta px-6 py-12">
      <div className="w-full max-w-[340px]">
        <div className="carta-termica seghettato mono bg-bianco px-6 pb-10 pt-6 text-[12.5px] leading-[1.7] text-nero shadow-[0_10px_24px_-14px_rgba(29,46,107,.35)]">
          <div className="mb-3 flex justify-center"><Marchio size={34} /></div>
          <p className="text-center font-semibold">BOTTEGA GALIMBERTI</p>
          <p className="my-2 border-y border-dashed border-bordeaux/60 py-0.5 text-center text-[11px] font-semibold text-bordeaux">DEMO – SENZA VALORE FISCALE</p>
          <div className="mt-3 flex justify-between"><span>PAGINA</span><span>NON TROVATA</span></div>
          <div className="flex justify-between"><span>ERRORE</span><span>404</span></div>
          <div className="mt-2 flex justify-between border-t border-dashed border-riga-forte pt-2 font-semibold"><span>TOTALE</span><span>0,00</span></div>
        </div>
        <h1 className="mt-8 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-inchiostro">Questo scontrino si è perso nel cassetto.</h1>
        <p className="mt-2 text-[15px] text-grafite">L&apos;indirizzo non porta da nessuna parte. Torna al banco e riparti da lì.</p>
        <Link href="/cassa" className="mt-5 inline-flex h-12 items-center rounded-m bg-bordeaux px-5 font-medium text-bianco hover:bg-bordeaux-scuro">Torna alla cassa</Link>
      </div>
    </main>
  );
}
