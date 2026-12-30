import Link from "next/link";

/** Il nome come sul cartello sopra il portone: "Officina" piccolo, BORMIDA nel blocco nero inclinato. */
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex min-h-11 items-center gap-2 no-underline">
      <span className="text-[15px] font-semibold leading-none">Officina</span>
      <span className="logo-blocco">
        <span className="t-espanso text-[24px] leading-none">Bormida</span>
      </span>
      <span className="sr-only">, pagina iniziale</span>
    </Link>
  );
}
