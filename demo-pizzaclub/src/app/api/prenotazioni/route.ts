import { codiceAttivo } from "@/lib/repo/pubblico";
import { indirizzo } from "@/lib/codici";
import { prenotazioniDel, settimanaPrenotazioni } from "@/lib/repo/sala";
import { rotta } from "@/lib/rotta";
import { ambito, Errore } from "@/lib/sessione";
import { oggi } from "@/lib/tempo";
export const GET = rotta(async (req) => {
  const u = new URL(req.url);
  const a = await ambito(u.searchParams.get("locale"));
  const g = u.searchParams.get("giorno") || oggi();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g)) throw new Errore(400, "Giorno non valido.");
  const cod = a.unico === "prossima" ? "" : (a.unico ?? "");
  return { oggi: oggi(), giorno: g, prenotazioni: await prenotazioniDel(a, g), giorni: await settimanaPrenotazioni(a), link: indirizzo("prenotazione", await codiceAttivo("prenotazione", cod), u.origin) };
});
