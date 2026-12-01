import Link from "next/link";
import Logo from "@/components/Logo";
import { emailSessione } from "@/lib/sessione";
import { MODALITA_DEMO } from "@/lib/db";

export default async function LayoutArea({ children }: LayoutProps<"/">) {
  const email = await emailSessione().catch(() => null);
  return (
    <>
      {MODALITA_DEMO ? (
        <p className="bg-corallo px-4 py-2 text-center text-[14px] font-semibold text-ink">
          Modalità demo: database non collegato, i dati si cancellano da soli.
        </p>
      ) : null}
      <header className="border-b border-panna/10">
        <div className="wrap flex h-[68px] items-center justify-between gap-4">
          <Link href="/" className="text-[24px]" aria-label="YBD Studio, torna al sito">
            <Logo />
          </Link>
          {email ? (
            <div className="flex items-center gap-3 text-[15px]">
              <span className="hidden text-fumo sm:inline">{email}</span>
              <form action="/api/esci" method="post">
                <button className="btn btn-linea !min-h-11 !px-4 !text-[15px]">Esci</button>
              </form>
            </div>
          ) : null}
        </div>
      </header>
      <main id="contenuto" className="pb-24">
        {children}
      </main>
    </>
  );
}
