"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avvio, useDati } from "@/components/ui/Avvio";
import { Icona, type NomeIcona } from "@/components/ui/Icona";
import { Toasts } from "@/components/ui/Toast";

const TAB: { href: string; label: string; icona: NomeIcona }[] = [
  { href: "/area", label: "Home", icona: "casa" },
  { href: "/area/prenota", label: "Prenota", icona: "calendario" },
  { href: "/area/check-in", label: "Check-in", icona: "qr" },
  { href: "/area/progressi", label: "Progressi", icona: "grafico" },
  { href: "/area/profilo", label: "Profilo", icona: "utente" },
];

export function AreaShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const dati = useDati();
  return (
    <div className="min-h-dvh bg-[#e9e9e2] lg:py-6">
      <Avvio />
      <div className="relative mx-auto flex min-h-dvh max-w-[480px] flex-col bg-gesso lg:min-h-[calc(100dvh-3rem)] lg:overflow-hidden lg:rounded-[28px] lg:shadow-[var(--ombra-l)]">
        <main id="contenuto" className="flex-1 pb-[calc(76px+env(safe-area-inset-bottom))]">
          {dati ? children : <Caricamento />}
        </main>
        <nav aria-label="Area clienti" className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-linea bg-carta pb-[env(safe-area-inset-bottom)] lg:absolute">
          <ul className="grid grid-cols-5">
            {TAB.map((t) => {
              const attivo = t.href === "/area" ? path === "/area" : path.startsWith(t.href);
              return (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    aria-current={attivo ? "page" : undefined}
                    className={`flex min-h-[64px] flex-col items-center justify-center gap-1 text-[0.72rem] font-semibold transition-colors ${attivo ? "text-cobalto" : "text-grafite-3 hover:text-grafite"}`}
                  >
                    <span className={`grid h-8 w-12 place-items-center rounded-full transition-colors ${attivo ? "bg-cobalto-velo" : ""}`}>
                      <Icona nome={t.icona} size={22} />
                    </span>
                    {t.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <p className="mx-auto hidden max-w-[480px] pt-4 text-center text-[0.82rem] text-grafite-2 lg:block">
        Area clienti dimostrativa · pensata per il telefono ·{" "}
        <Link href="/accesso" className="underline underline-offset-2">
          cambia accesso
        </Link>
      </p>
      <Toasts />
    </div>
  );
}

function Caricamento() {
  return (
    <div className="grid gap-4 p-5" aria-busy="true" aria-label="Caricamento">
      <div className="h-40 animate-pulse rounded-[var(--radius-l)] bg-linea" />
      <div className="h-24 animate-pulse rounded-[var(--radius-l)] bg-linea" />
      <div className="h-24 animate-pulse rounded-[var(--radius-l)] bg-linea" />
    </div>
  );
}
