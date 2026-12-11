"use client";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { vai } from "./transizione";

type Props = Omit<ComponentProps<typeof NextLink>, "href"> & { href: string };

/** Link interno con transizione "colata d'oro". Ctrl/⌘-click e nuove schede restano normali. */
export function Link({ href, onClick, ...rest }: Props) {
  const router = useRouter();
  return (
    <NextLink
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (rest.target === "_blank" || href.startsWith("#") || /^(https?:|mailto:|tel:)/.test(href)) return;
        e.preventDefault();
        vai(href, router);
      }}
    />
  );
}
