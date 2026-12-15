import { ChatCircleText, HouseLine, Ticket, Vault } from "@phosphor-icons/react/dist/ssr";
import type { IdScelta } from "@data/scelte";

const MAPPA = { consulente: ChatCircleText, sportello: Ticket, mutuo: HouseLine, servizi: Vault };

export function IconaScelta({ id, className = "" }: { id: IdScelta; className?: string }) {
  const I = MAPPA[id];
  return <I weight="light" className={className} aria-hidden />;
}
