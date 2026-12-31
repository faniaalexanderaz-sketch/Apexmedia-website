import { redirect } from "next/navigation";
import { Benvenuto } from "@/components/Benvenuto";
import { Fornitore } from "@/components/Contesto";
import { Guscio } from "@/components/Guscio";
import { LOCALE_ESEMPIO } from "@/data/locali";
import { archivioProvvisorio } from "@/lib/db";
import { codiceAttivo } from "@/lib/repo/pubblico";
import { sessione } from "@/lib/sessione";

export default async function Gestionale({ children }: { children: React.ReactNode }) {
  const s = await sessione();
  if (!s) redirect("/entra");
  const [iscriviti, prenota] = await Promise.all([codiceAttivo("iscrizione", LOCALE_ESEMPIO, "presenta"), codiceAttivo("prenotazione", s.ruolo === "locale" ? s.locale : "")]);
  return (
    <Fornitore ruolo={s.ruolo} massimo={s.massimo} mio={s.locale}>
      <Guscio provvisorio={archivioProvvisorio()}>{children}</Guscio>
      <Benvenuto nome={process.env.NOME_REFERENTE ?? ""} iscriviti={`/i/${iscriviti}`} prenota={`/p/${prenota}`} />
    </Fornitore>
  );
}
