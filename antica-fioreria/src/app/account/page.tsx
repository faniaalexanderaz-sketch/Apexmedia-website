import type { Metadata } from "next";
import { Account } from "@/componenti/Account";

export const metadata: Metadata = { title: "Area clienti", robots: { index: false, follow: false } };

export default function Pagina() {
  return (
    <div className="contenitore pagina pagina--stretta">
      <h1 className="titolo-2">Area clienti</h1>
      <Account />
    </div>
  );
}
