import Link from "next/link";
import { FORMULE, VANTAGGI } from "@data/club";
import { euro } from "@/lib/soldi";

export function ClubTeaser() {
  return (
    <section id="club" aria-labelledby="club-titolo" className="su-scuro sezione bg-rosso text-carta">
      <div className="contenitore grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="occhiello text-oro">Wine club</p>
          <h2 id="club-titolo" className="titolo t-xl mt-5">
            Quattro casse <span className="corsivo">all&apos;anno.</span>
          </h2>
          <p className="mt-6 max-w-[30rem] text-[1.0625rem] text-carta/85">
            A marzo, giugno, settembre e dicembre Lucia prepara una cassetta con quello che sta bevendo lei, spesso prima che vada in vendita. Ti fermi quando vuoi.
          </p>
          <div className="mt-9 flex flex-wrap gap-x-10 gap-y-5">
            {FORMULE.map((f) => (
              <p key={f.id}>
                <span className="block text-[0.875rem] text-carta/75">{f.nome}</span>
                <span className="num font-[family-name:var(--f-titolo)] text-[2.25rem] leading-none">{euro(f.prezzo, false)}</span>
                <span className="text-[0.875rem] text-carta/75"> a trimestre</span>
              </p>
            ))}
          </div>
          <Link href="/wine-club" className="btn btn-carta mt-9">
            Iscriviti al wine club
          </Link>
        </div>
        <ul className="grid content-start gap-0 lg:col-span-6 lg:col-start-7">
          {VANTAGGI.map((v) => (
            <li key={v.titolo} className="border-t border-carta/25 py-5 last:border-b">
              <p className="font-[family-name:var(--f-titolo)] text-[1.35rem]">{v.titolo}</p>
              <p className="mt-1 text-[0.9375rem] text-carta/80">{v.testo}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
