"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { contaPizze } from "@/lib/carrello";
import { useIdratato, useTondo } from "@/lib/store";
import { TIMBRI_PER_PREMIO } from "@/lib/timbri";
import { IcoCasa } from "../Icone";
import { Tessera } from "./Tessera";

interface EventoInstallazione extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function AggiungiAllaHome() {
  const evento = useRef<EventoInstallazione | null>(null);
  const [disponibile, setDisponibile] = useState(false);
  const [ios, setIos] = useState(false);
  const [installata, setInstallata] = useState(false);
  const [aiuto, setAiuto] = useState(false);

  useEffect(() => {
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setInstallata(window.matchMedia("(display-mode: standalone)").matches);
    const prima = (e: Event) => {
      e.preventDefault();
      evento.current = e as EventoInstallazione;
      setDisponibile(true);
    };
    const fatto = () => setInstallata(true);
    window.addEventListener("beforeinstallprompt", prima);
    window.addEventListener("appinstalled", fatto);
    return () => {
      window.removeEventListener("beforeinstallprompt", prima);
      window.removeEventListener("appinstalled", fatto);
    };
  }, []);

  if (installata) return <p className="font-semibold">La tessera è già sulla tua Home. Aprila da lì.</p>;

  return (
    <div>
      <button
        type="button"
        className="btn btn-crema"
        onClick={async () => {
          if (evento.current) {
            await evento.current.prompt();
            const scelta = await evento.current.userChoice;
            if (scelta.outcome === "accepted") setInstallata(true);
            evento.current = null;
            setDisponibile(false);
          } else setAiuto((v) => !v);
        }}
        aria-expanded={disponibile ? undefined : aiuto}
      >
        <IcoCasa size={20} /> Aggiungi alla Home
      </button>
      {aiuto && (
        <p className="mt-3 max-w-[46ch] rounded-[18px] bg-white p-4 text-[0.95rem] ring-2 ring-[var(--color-nero)]">
          {ios ? (
            <>
              Su iPhone: tocca il tasto <strong>Condividi</strong> in basso in Safari, poi <strong>Aggiungi alla schermata Home</strong>. La tessera si apre come un&apos;app.
            </>
          ) : (
            <>
              Apri il menu del browser (i tre puntini) e scegli <strong>Installa app</strong> o <strong>Aggiungi a schermata Home</strong>.
            </>
          )}
        </p>
      )}
    </div>
  );
}

export function PaginaFedelta() {
  const router = useRouter();
  const pronto = useIdratato((s) => s.pronto);
  const tessera = useTondo((s) => s.tessera);
  const visti = useTondo((s) => s.timbriVisti);
  const segnaVisti = useTondo((s) => s.segnaTimbriVisti);
  const timbroDemo = useTondo((s) => s.timbroDemo);
  const righe = useTondo((s) => s.righe);
  const impostaCodice = useTondo((s) => s.impostaCodice);
  const avvisa = useTondo((s) => s.avvisa);
  const cliente = useTondo((s) => s.cliente);
  const [animati, setAnimati] = useState(0);
  const [copiato, setCopiato] = useState("");
  const codiciPrima = useRef<number | null>(null);
  const [festa, setFesta] = useState<string | null>(null);

  // I timbri presi dall'ultima visita si timbrano davanti a te, una volta sola.
  useEffect(() => {
    if (!pronto) return;
    const nuovi = Math.min(tessera.timbri, Math.max(0, tessera.totali - visti));
    setAnimati(nuovi);
    if (tessera.totali !== visti) {
      const t = window.setTimeout(segnaVisti, 400 + nuovi * 450);
      return () => window.clearTimeout(t);
    }
  }, [pronto, tessera.totali, tessera.timbri, visti, segnaVisti]);

  // Nuovo codice: festa
  useEffect(() => {
    if (!pronto) return;
    if (codiciPrima.current !== null && tessera.codici.length > codiciPrima.current) {
      setFesta(tessera.codici[tessera.codici.length - 1].codice);
    }
    codiciPrima.current = tessera.codici.length;
  }, [pronto, tessera.codici]);

  const liberi = tessera.codici.filter((c) => !c.usato);
  const usati = tessera.codici.filter((c) => c.usato);
  const pizzeNelCarrello = contaPizze(righe);

  function usa(codice: string) {
    impostaCodice(codice);
    if (pizzeNelCarrello > 0) {
      router.push("/cassa");
    } else {
      avvisa("Codice pronto: scegli la pizza e lo trovi già alla cassa.");
      router.push("/#stagione");
    }
  }

  async function copia(codice: string) {
    try {
      await navigator.clipboard.writeText(codice);
      setCopiato(codice);
      window.setTimeout(() => setCopiato(""), 2000);
    } catch {
      avvisa("Non riesco a copiarlo: scrivilo a mano alla cassa.");
    }
  }

  return (
    <div>
      <section data-tinta="pomodoro" className="bg-[var(--color-pomodoro)]">
        <div className="contenitore grid items-center gap-10 py-10 md:py-16 lg:grid-cols-[1fr_1.15fr]">
          <div className="text-[var(--color-crema)]">
            <h1 className="titolo titolo-xl">La tua tessera.</h1>
            <ul className="mt-6 max-w-[46ch] space-y-2 rounded-[24px] bg-[var(--color-crema)] p-5 text-[var(--color-nero)]">
              <li>Ogni pizza ordinata qui vale un timbro. Fritti, dolci e bibite no.</li>
              <li>Al decimo timbro nasce un codice: la pizza più cara del prossimo ordine è gratis.</li>
              <li>La pizza gratis non dà timbri. I codici non scadono.</li>
            </ul>
            <div className="mt-6">
              <AggiungiAllaHome />
            </div>
          </div>
          <div>
            {pronto ? <Tessera timbri={tessera.timbri} premi={liberi.length} animati={animati} nome={cliente.nome || undefined} /> : <div className="aspect-[5/3] rounded-[30px] bg-[var(--color-crema)]/60" />}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button type="button" className="btn btn-nero" onClick={timbroDemo}>
                Aggiungi un timbro (demo)
              </button>
              <p className="titolo text-[1.2rem] font-bold text-[var(--color-crema)]">
                {pronto ? `Mancano ${TIMBRI_PER_PREMIO - tessera.timbri} timbri alla pizza gratis` : ""}
              </p>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {festa && (
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="festa-titolo"
            onKeyDown={(e) => e.key === "Escape" && setFesta(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] grid place-items-center bg-[rgb(26_26_26/0.6)] p-4"
          >
            <motion.div
              initial={{ scale: 0.6, rotate: -8 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 16 }}
              className="w-[min(420px,100%)] rounded-[32px] border-[3px] border-[var(--color-nero)] bg-[var(--color-crema)] p-7 text-center"
            >
              <p className="occhiello text-[var(--color-pomodoro-testo)]">Dieci timbri</p>
              <h2 id="festa-titolo" className="titolo titolo-l mt-2">
                Pizza gratis.
              </h2>
              <p className="mt-3">Il tuo codice:</p>
              <p className="titolo mt-1 rounded-2xl bg-[var(--color-pistacchio)] py-3 text-[1.7rem] tracking-wide">{festa}</p>
              <p className="mt-3 text-[0.95rem] text-[var(--color-nero-2)]">Vale la pizza più cara del prossimo ordine. Lo trovi anche qui sotto e alla cassa.</p>
              <div className="mt-5 flex flex-col gap-2">
                <button type="button" className="btn btn-blu" onClick={() => usa(festa)} autoFocus>
                  Usalo adesso
                </button>
                <button type="button" className="btn btn-chiaro" onClick={() => setFesta(null)}>
                  Lo tengo per dopo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section className="contenitore py-12 md:py-16">
        <h2 className="titolo titolo-m">Le tue pizze gratis</h2>
        {!pronto ? null : liberi.length === 0 ? (
          <p className="mt-3 max-w-[52ch] text-[var(--color-nero-2)]">
            Ancora nessuna: ti mancano {TIMBRI_PER_PREMIO - tessera.timbri} timbri. Per provare la demo, premi «Aggiungi un timbro» qui sopra fino al decimo.
          </p>
        ) : (
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {liberi.map((c) => (
              <li key={c.codice} className="flex flex-wrap items-center gap-3 rounded-[24px] bg-white p-4 ring-2 ring-[var(--color-nero)]">
                <p className="titolo mr-auto text-[1.3rem] tracking-wide">{c.codice}</p>
                <button type="button" className="btn btn-chiaro btn-piccolo" onClick={() => copia(c.codice)}>
                  {copiato === c.codice ? "Copiato" : "Copia"}
                </button>
                <button type="button" className="btn btn-blu btn-piccolo" onClick={() => usa(c.codice)}>
                  Usalo adesso
                </button>
              </li>
            ))}
          </ul>
        )}
        {usati.length > 0 && <p className="mt-4 text-[0.92rem] text-[var(--color-nero-2)]">Già usati: {usati.map((c) => c.codice).join(", ")}.</p>}
        <p className="mt-8 text-[0.95rem]">
          Timbri presi da sempre: <strong>{pronto ? tessera.totali : "…"}</strong>.{" "}
          <Link href="/ordini" className="link inline-flex min-h-12 items-center">
            Vedi i tuoi ordini
          </Link>
        </p>
      </section>
    </div>
  );
}
