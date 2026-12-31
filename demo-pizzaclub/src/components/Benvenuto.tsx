"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { useDemo } from "./Contesto";
import { Margherita } from "./Margherita";

export function Benvenuto({ nome, iscriviti, prenota }: { nome: string; iscriviti: string; prenota: string }) {
  const d = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const { ruolo } = useDemo();
  useEffect(() => {
    if (localStorage.getItem("pizzaclub-benvenuto")) return;
    d.current?.showModal();
  }, []);
  const chiudi = () => {
    localStorage.setItem("pizzaclub-benvenuto", "1");
    d.current?.close();
  };
  const largo = () => matchMedia("(min-width: 1024px)").matches;
  return (
    <dialog ref={d} className="benvenuto" aria-labelledby="t-benvenuto" onCancel={chiudi}>
      <div className="benvenuto-dentro">
        <div>
          <h2 id="t-benvenuto">{nome ? `${nome}, abbiamo` : "Abbiamo"} pensato a questo per PizzaClub.</h2>
          <p>È una prova: clienti, prenotazioni e incassi sono inventati. I locali sono i vostri.</p>
          <ol>
            <li><button onClick={() => { chiudi(); if (ruolo === "sede" && largo()) router.push("/presenta"); else window.open(iscriviti, "_blank"); }}>Iscriviti come un cliente<ArrowRight aria-hidden weight="bold" /></button></li>
            <li><button onClick={() => { chiudi(); window.open(prenota, "_blank"); }}>Prenota un tavolo<ArrowRight aria-hidden weight="bold" /></button></li>
            <li><button onClick={() => { chiudi(); router.push("/messaggi?gruppo=mancano"); }}>Scrivi a chi non torna da un po&apos;<ArrowRight aria-hidden weight="bold" /></button></li>
          </ol>
          <button className="tasto" autoFocus onClick={chiudi}>Inizia</button>
        </div>
        <Margherita petali={1} da={0} tono="bianco" disegna ritardo={1100} />
      </div>
    </dialog>
  );
}
