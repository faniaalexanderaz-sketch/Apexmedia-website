import Link from "next/link";
import Logo from "./Logo";
import { SITO } from "@/lib/sito";
import BottoneCookie from "./BottoneCookie";

export default function PiePagina() {
  return (
    <footer className="relative z-10 border-t border-panna/10 bg-ink pb-[max(32px,env(safe-area-inset-bottom))] pt-16">
      <div className="wrap grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo forma="blocco" className="text-[56px] text-panna" />
          <p className="mt-5 max-w-[30ch] text-fumo">
            {SITO.significato}. Video animati in abbonamento per chi vende online e sui social.
          </p>
        </div>
        <nav aria-label="Servizio" className="flex flex-col gap-2">
          <p className="occhiello mb-2 text-fumo">Servizio</p>
          <Link className="link w-fit py-1" href="/portfolio">Portfolio</Link>
          <Link className="link w-fit py-1" href="/stili">I 12 stili</Link>
          <Link className="link w-fit py-1" href="/prezzi">Prezzi</Link>
          <Link className="link w-fit py-1" href="/prova">Prova a 49 €</Link>
          <Link className="link w-fit py-1" href="/#domande">Domande</Link>
        </nav>
        <nav aria-label="Clienti" className="flex flex-col gap-2">
          <p className="occhiello mb-2 text-fumo">Clienti</p>
          <Link className="link w-fit py-1" href="/accedi">Area cliente</Link>
          <a className="link w-fit py-1" href={`mailto:${SITO.email}`}>{SITO.email}</a>
        </nav>
        <nav aria-label="Note legali" className="flex flex-col gap-2">
          <p className="occhiello mb-2 text-fumo">Note legali</p>
          <Link className="link w-fit py-1" href="/termini">Termini di servizio</Link>
          <Link className="link w-fit py-1" href="/privacy">Privacy</Link>
          <Link className="link w-fit py-1" href="/cookie">Cookie</Link>
          <BottoneCookie />
        </nav>
      </div>
      <div className="wrap mt-14 flex flex-col gap-2 border-t border-panna/10 pt-6 text-[14px] text-fumo sm:flex-row sm:justify-between">
        <p>© {new Date().getFullYear()} YBD Studio</p>
        <p>
          Un progetto{" "}
          <a href="https://infoapex.eu" className="link text-panna/90" rel="noopener">
            Apex Media
          </a>
        </p>
      </div>
    </footer>
  );
}
