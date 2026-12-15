import type { Metadata } from "next";
import { Shell } from "@/components/shell/Shell";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
