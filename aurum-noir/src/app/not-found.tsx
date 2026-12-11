import { Link } from "@/components/motion/TransitionLink";

export default function NonTrovata() {
  return (
    <section className="wrap flex min-h-[70vh] flex-col items-start justify-center sotto-testata pb-20">
      <p className="etichetta text-aurum">Errore 404</p>
      <h1 className="titolo mt-4 text-[clamp(3rem,8vw,6.5rem)]">
        Questa pagina <em>non c&apos;è</em>.
      </h1>
      <p className="mt-5 max-w-md text-[17px] text-avorio/80">Forse il prodotto è fuori stagione o il link è cambiato. La boutique è sempre aperta.</p>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Link href="/boutique" className="cta cta-oro">
          Entra in boutique
        </Link>
        <Link href="/contatti" className="link-oro text-[12px] font-semibold tracking-[0.2em] uppercase">
          Chiedi al Concierge
        </Link>
      </div>
    </section>
  );
}
