const PUNTI = [
  { t: "Consegna in 48 ore", i: "M10 2a8 8 0 1 0 0 16 8 8 0 0 0 0-16Zm0 3v5l3.5 2" },
  { t: "Revisioni illimitate", i: "M4 10a6 6 0 0 1 10.5-4M16 10a6 6 0 0 1-10.5 4M14 2.5V6h-3.5M6 17.5V14h3.5" },
  { t: "Disdici quando vuoi", i: "M5 5l10 10M15 5 5 15" },
  { t: "Ti piace o ti rimborsiamo", i: "M10 2 3.5 4.5v5c0 4 2.8 7.2 6.5 8.5 3.7-1.3 6.5-4.5 6.5-8.5v-5L10 2Zm-3 8 2 2 4-4" },
];

export default function Fiducia({ className }: { className?: string }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-6 gap-y-3 text-[15px] md:flex md:flex-wrap md:gap-x-7 ${className ?? ""}`}>
      {PUNTI.map((p) => (
        <li key={p.t} className="flex items-center gap-2">
          <svg viewBox="0 0 20 20" className="h-5 w-5 shrink-0 text-lime" aria-hidden="true">
            <path d={p.i} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p.t}
        </li>
      ))}
    </ul>
  );
}
