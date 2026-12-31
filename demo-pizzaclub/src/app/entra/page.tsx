import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Entra } from "@/components/Entra";
import { sessione } from "@/lib/sessione";
export const metadata: Metadata = { title: "Entra" };
export default async function P() {
  if (await sessione()) redirect("/oggi");
  return (
    <main className="entra">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="entra-foto" src="/materiali/somma-lombardo.webp" alt="" />
      <div className="entra-modulo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/materiali/logo-bianco.webp" alt="PizzaClub No Limits" />
        <h1>Clienti, prenotazioni e incassi di tutta la rete</h1>
        <Entra />
        <p>Dimostrazione preparata da Apex Media. Clienti, prenotazioni e incassi sono inventati.</p>
      </div>
    </main>
  );
}
