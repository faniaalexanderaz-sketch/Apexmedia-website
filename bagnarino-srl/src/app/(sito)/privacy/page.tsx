import { PaginaPrivacy, metadatiPrivacy } from "@/pagine/privacy";

export const generateMetadata = () => metadatiPrivacy();

export default function Pagina() {
  return <PaginaPrivacy />;
}
