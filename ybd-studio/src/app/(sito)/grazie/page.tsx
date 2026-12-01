import type { Metadata } from "next";
import Link from "next/link";
import ConversioneGrazie from "@/components/ConversioneGrazie";

export const metadata: Metadata = {
  title: "Pagamento ricevuto",
  robots: { index: false },
};

export default async function Grazie({ searchParams }: PageProps<"/grazie">) {
  const sp = await searchParams;
  const tipo = sp.tipo === "abbonamento" ? "abbonamento" : "prova";
  const sessione = typeof sp.session_id === "string" ? sp.session_id : undefined;
  return (
    <section>
      <ConversioneGrazie tipo={tipo} sessione={sessione} />
      <div className="wrap flex min-h-[calc(100svh-68px)] flex-col items-start justify-center py-16">
        <p className="occhiello text-lime">Pagamento ricevuto</p>
        <h1 className="titolo mt-5 max-w-[16ch] text-[clamp(48px,7vw,96px)]">
          {tipo === "abbonamento" ? "Benvenuto in YBD Studio." : "Perfetto, il tuo primo video è in arrivo."}
        </h1>
        <p className="mt-6 max-w-[52ch] text-[19px] text-fumo">
          Ti abbiamo mandato un&apos;email con il link per entrare nella tua area cliente. Da lì compili la richiesta in 2
          minuti e noi partiamo. Non la trovi? Guarda anche nello spam, oppure entra da qui con la stessa email del
          pagamento.
        </p>
        <Link href="/accedi" className="btn btn-lime mt-9">
          Entra nell&apos;area cliente <span className="freccia" aria-hidden>→</span>
        </Link>
      </div>
    </section>
  );
}
