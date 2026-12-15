import type { Metadata } from "next";

// Area clienti dimostrativa: mai indicizzata, esclusa dalla sitemap.
export const metadata: Metadata = {
  title: { default: "Area clienti (demo)", template: "%s · Area clienti demo · Credito Cittadella" },
  robots: { index: false, follow: false, nocache: true },
};

export default function LayoutArea({ children }: { children: React.ReactNode }) {
  return children;
}
