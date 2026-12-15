import { Info } from "@phosphor-icons/react/dist/ssr";

export function Illustrativo({ children, className = "" }: { children?: React.ReactNode; className?: string }) {
  return (
    <p className={`flex items-start gap-3 rounded-[6px] border border-pietra-2 bg-carta p-4 text-[1rem] ${className}`}>
      <Info size={22} weight="light" className="mt-0.5 shrink-0 text-ottone-testo" aria-hidden />
      <span>
        <strong>Esempio a scopo illustrativo, non costituisce offerta.</strong> {children ?? "Tassi, canoni e vantaggi sono inventati: Credito Cittadella è una banca dimostrativa."}
      </span>
    </p>
  );
}
