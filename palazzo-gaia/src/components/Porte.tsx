"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";

/**
 * Passaggio tra le pagine: due ante di ferro si chiudono, la pagina cambia, le ante si riaprono.
 * Vale per i link con data-porte. Senza animazioni (movimento ridotto) è un normale link.
 */
export function Porte() {
  const router = useRouter();
  const pathname = usePathname();
  const ante = useRef<HTMLDivElement>(null);
  const inCorso = useRef(false);

  useEffect(() => {
    const clic = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("a[data-porte]");
      if (!a || !document.documentElement.classList.contains("anima")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      e.stopPropagation();
      if (inCorso.current) return;
      inCorso.current = true;
      const [s, d] = Array.from(ante.current!.children) as HTMLElement[];
      gsap
        .timeline({
          onComplete: () => {
            window.scrollTo(0, 0);
            router.push(url.pathname + url.search);
          },
        })
        .to([s, d], { scaleX: 1, duration: 0.55, ease: "expo.inOut" });
    };
    document.addEventListener("click", clic, true);
    return () => document.removeEventListener("click", clic, true);
  }, [router]);

  useEffect(() => {
    if (!inCorso.current || !ante.current) return;
    const [s, d] = Array.from(ante.current.children) as HTMLElement[];
    gsap.to([s, d], {
      scaleX: 0,
      duration: 0.7,
      delay: 0.12,
      ease: "expo.inOut",
      onComplete: () => {
        inCorso.current = false;
      },
    });
  }, [pathname]);

  return (
    <div className="porte" ref={ante} aria-hidden>
      <div />
      <div />
    </div>
  );
}
