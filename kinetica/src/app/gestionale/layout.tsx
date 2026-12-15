import type { Metadata } from "next";
import { Shell } from "@/components/gestionale/Shell";

export const metadata: Metadata = {
  title: { default: "Gestionale", template: "%s · Gestionale Kinetica" },
  robots: { index: false, follow: false },
};

export default function LayoutGestionale({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
