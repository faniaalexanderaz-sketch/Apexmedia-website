"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { suona } from "@/components/ui/useSound";
import { useSito } from "@/components/Sito";

export function NavLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const attuale = usePathname() === href;
  return (
    <Link href={href} className={`nav-link ${className ?? ""}`} aria-current={attuale ? "page" : undefined}>
      {children}
    </Link>
  );
}

/** Sul telefono la testata ha spazio per un solo link: quello dell'altra pagina */
export function NavMobile() {
  const suChiSiamo = usePathname() === "/bagnarino";
  const { t } = useSito();
  return (
    <Link href={suChiSiamo ? "/" : "/bagnarino"} className="nav-link text-[15px]">
      {suChiSiamo ? t("tutte.menu.assistenza") : t("tutte.menu.chi-siamo")}
    </Link>
  );
}

/**
 * Piano Plus: tre pagine non stanno accanto al logo, quindi sul telefono c'è un tasto
 * "Menu" che apre le voci sotto la testata. Si chiude scegliendo una voce, toccando
 * fuori o con Esc.
 */
export function MenuMobile({ voci }: { voci: { href: string; etichetta: string }[] }) {
  const pagina = usePathname();
  const { t } = useSito();
  const [aperto, setAperto] = useState(false);
  const id = useId();
  const guscio = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aperto) return;
    const conTasto = (e: KeyboardEvent) => e.key === "Escape" && setAperto(false);
    const fuori = (e: PointerEvent) => {
      if (!guscio.current?.contains(e.target as Node)) setAperto(false);
    };
    document.addEventListener("keydown", conTasto);
    document.addEventListener("pointerdown", fuori);
    return () => {
      document.removeEventListener("keydown", conTasto);
      document.removeEventListener("pointerdown", fuori);
    };
  }, [aperto]);

  return (
    <div ref={guscio}>
      <button
        type="button"
        className="menu-tasto"
        aria-expanded={aperto}
        aria-controls={id}
        onClick={() => {
          suona("tick");
          setAperto((a) => !a);
        }}
      >
        {t("tutte.menu.apri")}
        <span className="righe" aria-hidden="true" />
      </button>
      {aperto && (
        <nav id={id} className="menu-pannello" aria-label="Principale">
          <div className="contenitore">
            {voci.map((v) => (
              <Link key={v.href} href={v.href} aria-current={pagina === v.href ? "page" : undefined} onClick={() => setAperto(false)}>
                {v.etichetta}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}
