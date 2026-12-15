import Link from "next/link";

/** Logo come una targa d'officina: banda blu con la sigla della provincia, rivetti agli angoli. */
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex h-11 items-stretch border-[1.5px] border-nero bg-white no-underline">
      <span className="flex w-8 flex-col items-center justify-end bg-[#003399] pb-1 font-mono text-[11px] font-semibold leading-none text-white" aria-hidden="true">
        AL
      </span>
      <span className="relative flex flex-col justify-center px-3 leading-none">
        <span className="t-etichetta !text-[10px] !tracking-[0.2em] text-grigio">Officina </span>
        <span className="t-espanso text-[19px] !tracking-[-0.01em]">BORMIDA</span>
        <span className="sr-only">, pagina iniziale</span>
        <span className="absolute right-1 top-1 size-1 rounded-full bg-nero" aria-hidden="true" />
        <span className="absolute bottom-1 right-1 size-1 rounded-full bg-nero" aria-hidden="true" />
      </span>
    </Link>
  );
}
