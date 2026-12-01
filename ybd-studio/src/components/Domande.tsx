import { FAQ } from "@/lib/offerta";

export default function Domande() {
  return (
    <div className="divide-y divide-panna/10 border-y border-panna/10">
      {FAQ.map((f) => (
        <details key={f.d} className="group">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-5 text-[19px] font-semibold md:text-[21px]">
            {f.d}
            <span
              aria-hidden="true"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink-2 text-lime transition-transform duration-200 [transition-timing-function:var(--ease-scatto)] group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <p className="max-w-[68ch] pb-6 text-fumo">{f.r}</p>
        </details>
      ))}
    </div>
  );
}
