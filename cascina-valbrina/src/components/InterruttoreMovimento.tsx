"use client";

import { usePreferenze } from "@/lib/store";

export function InterruttoreMovimento() {
  const ridotto = usePreferenze((s) => s.ridotto);
  const set = usePreferenze((s) => s.setRidotto);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ridotto}
      onClick={() => set(!ridotto)}
      className="inline-flex min-h-11 flex-none items-center gap-3 rounded-full text-[0.875rem] text-carta"
    >
      <span className={`relative h-6 w-11 rounded-full border border-carta/60 transition-colors ${ridotto ? "bg-oro" : "bg-transparent"}`} aria-hidden>
        <span className={`absolute top-[3px] left-[3px] h-4 w-4 rounded-full transition-transform ${ridotto ? "translate-x-5 bg-inchiostro" : "bg-carta"}`} />
      </span>
      Riduci animazioni
    </button>
  );
}
