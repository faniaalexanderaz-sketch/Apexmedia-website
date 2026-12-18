"use client";
import { Bi, type BiVariant } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";

/** Nome del trattamento in cinese e italiano (dal listino). */
export function TreatmentName({ id, variant = "inline", className }: { id: string | null | undefined; variant?: BiVariant; className?: string }) {
  const { ref } = useApp();
  const t = ref.treatments.find((x) => x.id === id);
  if (!t) return <span className={className}>—</span>;
  return <Bi zh={t.nameZh} it={t.nameIt} variant={variant} className={className} />;
}

export function useStaffName() {
  const { ref } = useApp();
  return (id: string | null | undefined) => ref.staff.find((s) => s.id === id)?.name ?? null;
}
