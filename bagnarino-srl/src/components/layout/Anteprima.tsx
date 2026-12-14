"use client";

import { useEffect } from "react";

/**
 * Solo in anteprima: i link interni del sito portano con sé il token, così la titolare
 * resta sulle bozze anche cambiando pagina. Le ancore (#richiamami) funzionano come sempre.
 */
export function Anteprima({ token }: { token: string }) {
  useEffect(() => {
    const alClic = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const u = new URL(a.href, window.location.href);
      if (u.origin !== window.location.origin || u.searchParams.has("anteprima")) return;
      if (u.pathname === window.location.pathname && u.hash) return; // ancora nella stessa pagina
      e.preventDefault();
      e.stopPropagation();
      u.searchParams.set("anteprima", token);
      window.location.assign(u.toString());
    };
    document.addEventListener("click", alClic, true);
    return () => document.removeEventListener("click", alClic, true);
  }, [token]);
  return null;
}
