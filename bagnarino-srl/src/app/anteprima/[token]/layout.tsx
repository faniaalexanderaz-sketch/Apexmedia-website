import type { Metadata } from "next";
import { tokenDa } from "@/lib/contenuti";
import { Guscio } from "@/components/layout/Guscio";
import { Anteprima } from "@/components/layout/Anteprima";

/**
 * Anteprima delle bozze per l'app di gestione. Ogni pagina pubblica aperta con
 * `?anteprima=TOKEN` arriva qui (riscrittura in next.config.ts): legge le bozze senza
 * tenerle in memoria, si rifà a ogni apertura e Google non la deve indicizzare.
 */
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function LayoutAnteprima({ children, params }: { children: React.ReactNode; params: Promise<{ token: string }> }) {
  const token = tokenDa((await params).token);
  return (
    <Guscio anteprima={token}>
      {children}
      <Anteprima token={token} />
    </Guscio>
  );
}
