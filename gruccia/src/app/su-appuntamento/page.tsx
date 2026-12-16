import type { Metadata } from "next";
import { Appuntamento } from "@/components/appuntamento/Appuntamento";

export const metadata: Metadata = {
  title: "Su appuntamento",
  description: "Shopping privato a boutique chiusa, prova di quattro capi, modifiche sartoriali, giacche e cappotti su misura. Corso Roma 112, Alessandria.",
  alternates: { canonical: "/su-appuntamento" },
};

export default function Pagina() {
  return <Appuntamento />;
}
