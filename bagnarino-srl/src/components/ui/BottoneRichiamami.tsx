"use client";

import { usePathname } from "next/navigation";
import { useSito } from "@/components/Sito";
import { Button } from "./Button";

/** Le pagine che hanno il modulo in fondo: lì il pulsante scorre, altrove porta alla home */
const CON_MODULO = new Set(["/", "/bagnarino"]);
export const useAncoraModulo = () => (CON_MODULO.has(usePathname()) ? "#richiamami" : "/#richiamami");

export function BottoneRichiamami({
  className,
  freccia = false,
  variante = "primary",
  children,
}: {
  className?: string;
  freccia?: boolean;
  variante?: "primary" | "secondary";
  children?: React.ReactNode;
}) {
  const href = useAncoraModulo();
  const { t } = useSito();
  return (
    <Button href={href} variante={variante} freccia={freccia} className={className}>
      {children ?? t("tutte.menu.richiamami")}
    </Button>
  );
}
