import type { Metadata, Viewport } from "next";
import { AreaShell } from "@/components/area/AreaShell";

export const metadata: Metadata = {
  title: { default: "Area clienti", template: "%s · Area clienti Kinetica" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#2340D9" };

export default function LayoutArea({ children }: { children: React.ReactNode }) {
  return <AreaShell>{children}</AreaShell>;
}
