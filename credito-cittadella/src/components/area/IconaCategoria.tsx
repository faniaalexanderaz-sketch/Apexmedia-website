import {
  Bank,
  Barbell,
  Basket,
  Briefcase,
  Buildings,
  CashRegister,
  Coins,
  ForkKnife,
  GasPump,
  HandCoins,
  House,
  Lightning,
  Money,
  Percent,
  Receipt,
  ShoppingBag,
  Storefront,
  FirstAidKit,
  UsersThree,
  ArrowsLeftRight,
} from "@phosphor-icons/react";
import type { Categoria } from "@data/area";

const M: Record<Categoria, typeof Bank> = {
  stipendio: Briefcase,
  casa: House,
  bollette: Lightning,
  spesa: Basket,
  carburante: GasPump,
  ristoranti: ForkKnife,
  abbonamenti: Barbell,
  salute: FirstAidKit,
  shopping: ShoppingBag,
  prelievi: Money,
  bonifici: ArrowsLeftRight,
  incassi: CashRegister,
  fornitori: Storefront,
  tasse: Receipt,
  personale: UsersThree,
  affitto: Buildings,
  commissioni: Percent,
  altro: Coins,
};

export function IconaCategoria({ c, className = "" }: { c: Categoria; className?: string }) {
  const I = M[c] ?? HandCoins;
  return <I weight="light" className={className} aria-hidden />;
}
