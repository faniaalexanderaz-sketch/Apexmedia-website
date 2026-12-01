import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { sessione } from "@/lib/sessione";

export const metadata: Metadata = {
  title: "Accedi all'area cliente",
  description: "Entra nell'area cliente di YBD Studio con un link via email, senza password.",
  robots: { index: false },
};

const ERRORI: Record<string, string> = {
  email: "Questa email non sembra giusta. Controlla e riprova.",
  troppi: "Hai chiesto troppi link. Riprova tra 15 minuti.",
  scaduto: "Il link è scaduto o è già stato usato. Chiedine uno nuovo qui sotto.",
  "email-spente": "Le email non sono ancora attive. Scrivici e ti facciamo entrare noi.",
};

export default async function Accedi({ searchParams }: PageProps<"/accedi">) {
  const sp = await searchParams;
  const chi = await sessione().catch(() => null);
  if (chi) redirect(chi.admin ? "/admin" : "/area");
  const errore = typeof sp.errore === "string" ? ERRORI[sp.errore] : undefined;
  const inviato = sp.inviato === "1";
  const prova = typeof sp.prova === "string" && sp.prova.startsWith("/accedi/verifica?t=") ? sp.prova : null;

  return (
    <div className="wrap grid min-h-[calc(100svh-68px)] place-items-center py-16">
      <div className="w-full max-w-[480px]">
        <h1 className="titolo text-[clamp(44px,7vw,64px)]">{inviato ? "Controlla l'email" : "Entra nella tua area"}</h1>
        {inviato ? (
          <>
            <p className="mt-5 text-[18px] text-fumo">
              Se l&apos;indirizzo è di un cliente YBD Studio ti è appena arrivato un link per entrare. Vale 30 minuti.
              Non lo vedi? Guarda nello spam.
            </p>
            {prova ? (
              <p className="mt-6 rounded-2xl bg-ink-2 p-4 text-[15px] ring-1 ring-panna/10">
                Email non ancora attive (prova): <Link href={prova} className="link font-semibold text-lime">entra da qui</Link>
              </p>
            ) : null}
            <Link href="/accedi" className="link mt-8 inline-block">Usa un&apos;altra email</Link>
          </>
        ) : (
          <>
            <p className="mt-5 text-[18px] text-fumo">
              Niente password: scrivi l&apos;email che hai usato per pagare e ti mandiamo un link per entrare.
            </p>
            <form action="/api/accedi" method="post" className="mt-8 flex flex-col gap-3" noValidate>
              <label htmlFor="email" className="font-semibold">
                La tua email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                aria-invalid={!!errore}
                aria-describedby={errore ? "errore-email" : undefined}
                className="min-h-14 rounded-2xl border border-panna/20 bg-ink-2 px-4 text-[17px] text-panna placeholder:text-fumo/70"
                placeholder="nome@azienda.it"
              />
              {errore ? (
                <p id="errore-email" role="alert" className="text-[15px] font-medium text-corallo">
                  {errore}
                </p>
              ) : null}
              <button type="submit" className="btn btn-lime mt-2">
                Mandami il link <span className="freccia" aria-hidden>→</span>
              </button>
            </form>
            <p className="mt-8 text-[15px] text-fumo">
              Non sei ancora cliente?{" "}
              <Link href="/prova" className="link font-semibold text-panna">
                Prova il primo video a 49 €
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
