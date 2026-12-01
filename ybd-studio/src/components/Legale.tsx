export default function Legale({ titolo, aggiornato, children }: { titolo: string; aggiornato: string; children: React.ReactNode }) {
  return (
    <article className="wrap max-w-[780px] pb-24 pt-14 md:pt-20">
      <h1 className="titolo text-[clamp(40px,6vw,72px)]">{titolo}</h1>
      <p className="mt-4 text-fumo">Ultimo aggiornamento: {aggiornato}</p>
      <div className="legale mt-10 flex flex-col gap-5 text-[17px] leading-relaxed text-panna/90 [&_h2]:titolo [&_h2]:mt-8 [&_h2]:text-[28px] [&_h2]:text-panna [&_li]:ml-5 [&_li]:list-disc [&_a]:text-lime [&_a]:underline">
        {children}
      </div>
    </article>
  );
}
