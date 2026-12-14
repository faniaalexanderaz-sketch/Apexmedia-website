import { Guscio } from "@/components/layout/Guscio";

/* Le pagine pubbliche si rifanno al massimo ogni 5 minuti, e subito quando la titolare salva (POST /api/revalidate) */
export const revalidate = 300;

export default function LayoutSito({ children }: { children: React.ReactNode }) {
  return <Guscio>{children}</Guscio>;
}
