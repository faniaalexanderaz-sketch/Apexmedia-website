import { SCRITTA } from "@/lib/offerta";

/** Scritta che scorre continua (solo CSS). Con "riduci movimento" resta ferma. */
export default function Scritta() {
  const riga = (nascosta: boolean) => (
    <ul className="scritta-riga" aria-hidden={nascosta || undefined}>
      {SCRITTA.map((t) => (
        <li key={t} className="flex items-center gap-6 whitespace-nowrap pr-6">
          <span className="titolo largo text-[22px] uppercase md:text-[30px]">{t}</span>
          <span className="h-2 w-2 flex-none rounded-full bg-rosso shadow-[0_0_10px_#E23B33]" />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="scritta relative overflow-hidden border-y border-rosso/25 bg-rosso/[0.06] py-4 md:py-5">
      <div className="scritta-nastro flex w-max">
        {riga(false)}
        {riga(true)}
      </div>
    </div>
  );
}
