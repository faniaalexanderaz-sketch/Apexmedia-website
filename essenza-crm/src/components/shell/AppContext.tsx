"use client";
import { createContext, useContext } from "react";
import type { RefData } from "@/lib/server/queries";
import type { SessionUser } from "@/lib/server/session";

export type AppointmentLite = { id: string; clientId: string; clientName: string; startsAt: string; durationMin: number; treatmentId: string | null; staffId: string | null; notes: string | null };

export type AppCtx = {
  user: SessionUser;
  ref: RefData;
  demo: boolean;
  canSeeMoney: boolean;
  openVisit: (opts?: { clientId?: string; status?: "completata" | "no_show"; appointment?: { id: string; treatmentId: string | null; staffId: string | null } }) => void;
  openAppointment: (opts?: { clientId?: string; appointment?: AppointmentLite }) => void;
  openNewClient: (opts?: { phone?: string; name?: string; onCreated?: (id: string, name: string) => void }) => void;
  openSearch: (q?: string) => void;
};

export const AppContext = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp fuori da AppShell");
  return c;
}

/** Nome del trattamento nella lingua attiva (componente Bi per mostrarlo) */
export function useTreatment(id: string | null | undefined) {
  const { ref } = useApp();
  return ref.treatments.find((t) => t.id === id) ?? null;
}
