import { PaginaProdotti, metadatiProdotti } from "@/pagine/prodotti";

export const generateMetadata = () => metadatiProdotti();

export default function Pagina() {
  return <PaginaProdotti />;
}
