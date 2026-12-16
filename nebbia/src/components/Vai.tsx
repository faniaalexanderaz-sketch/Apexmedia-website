"use client";
// Collegamento che cambia vista passando dentro la nebbia: si infittisce, si cambia pagina, si dirada.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, type ComponentProps } from "react";
import { nebbia } from "@/lib/nebbia";
import { scorri } from "@/lib/scorri";

export function useVai() {
  const router = useRouter();
  return useCallback(
    async (href: string) => {
      const [percorso, ancora] = href.split("#");
      if (percorso === "" || percorso === window.location.pathname) {
        if (ancora) scorri.a(ancora);
        return;
      }
      await nebbia.copri();
      router.push(href);
    },
    [router],
  );
}

export function Vai({ href, onClick, ...resto }: ComponentProps<typeof Link> & { href: string }) {
  const vai = useVai();
  return (
    <Link
      href={href}
      {...resto}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        vai(href);
      }}
    />
  );
}
