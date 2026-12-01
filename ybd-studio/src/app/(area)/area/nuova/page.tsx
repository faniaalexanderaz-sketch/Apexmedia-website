import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sessione } from "@/lib/sessione";
import { disponibili } from "@/lib/regole";
import ModuloRichiesta from "@/components/area/ModuloRichiesta";

export const metadata: Metadata = { title: "Nuova richiesta", robots: { index: false } };

export default async function Nuova({ searchParams }: PageProps<"/area/nuova">) {
  const chi = await sessione();
  if (!chi?.cliente) redirect("/accedi");
  const disp = await disponibili(chi.cliente);
  const sp = await searchParams;
  return (
    <div className="wrap max-w-[920px] pt-10">
      <Link href="/area" className="link text-fumo">
        ← Torna all&apos;area
      </Link>
      <h1 className="titolo mt-6 text-[clamp(40px,6vw,72px)]">Nuova richiesta video</h1>
      <p className="mt-4 text-[18px] text-fumo">Due minuti e abbiamo tutto. Più dettagli ci dai, meno modifiche servono.</p>
      <div className="mt-10">
        {disp.puo ? (
          <ModuloRichiesta
            soloVerticale={chi.cliente.stato === "prova"}
            youtube={chi.cliente.piano === "youtube" && chi.cliente.stato !== "prova"}
            stileIniziale={typeof sp.stile === "string" ? sp.stile : undefined}
          />
        ) : (
          <div className="rounded-[28px] bg-ink-2 p-8 ring-1 ring-panna/10">
            <p className="text-[18px]">{disp.motivo}</p>
            <Link href="/prezzi" className="btn btn-lime mt-6">
              Guarda i piani <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
