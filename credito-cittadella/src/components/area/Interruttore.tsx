"use client";

export function Interruttore({ on, cambia, titolo, testo, disabilitato }: { on: boolean; cambia: () => void; titolo: React.ReactNode; testo: string; disabilitato?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabilitato}
      onClick={cambia}
      className="flex w-full items-center justify-between gap-4 py-4 text-left disabled:opacity-50"
    >
      <span>
        <span className="flex items-center gap-2 font-semibold text-notte">{titolo}</span>
        <span className="block text-[0.95rem] text-muto">{testo}</span>
      </span>
      <span className="interruttore" aria-hidden />
    </button>
  );
}
