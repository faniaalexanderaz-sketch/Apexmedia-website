import { PaginaChiSiamo, metadatiChiSiamo } from "@/pagine/chiSiamo";

export const generateMetadata = () => metadatiChiSiamo();

export default function Pagina() {
  return <PaginaChiSiamo />;
}
