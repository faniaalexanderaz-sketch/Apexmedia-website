"use client";
import { CalendarCheck, Check, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ClientPicker, type PickedClient } from "@/components/clients/ClientPicker";
import { WaButton } from "@/components/common/Contact";
import { useLang } from "@/components/i18n/LangProvider";
import { Bi, T } from "@/components/i18n/T";
import { useApp, type AppointmentLite } from "@/components/shell/AppContext";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input, Textarea } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { saveAppointment, type SavedAppointment } from "@/lib/actions/appointments";
import { addDaysIso } from "@/lib/calendar";
import { fmtDayLabel, todayISO, toLocalInput } from "@/lib/format";
import { itDate } from "@/lib/whatsapp";

/** Orari più usati: un tocco e basta. Per gli altri c'è il campo "altra ora". */
const HOURS = ["10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

/** Nuovo appuntamento (o modifica): chi viene, che giorno, a che ora. Il resto è facoltativo. */
export function AppointmentSheet({ open, onClose, initialClientId, initialClientName, appointment }: { open: boolean; onClose: () => void; initialClientId?: string; initialClientName?: string; appointment?: AppointmentLite }) {
  const { ref, openNewClient } = useApp();
  const { tb, mode } = useLang();
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const today = todayISO();
  const startLocal = appointment ? toLocalInput(new Date(appointment.startsAt)) : "";

  const [client, setClient] = useState<PickedClient | null>(
    appointment ? { id: appointment.clientId, name: appointment.clientName } : initialClientId ? { id: initialClientId, name: initialClientName ?? "…" } : null,
  );
  const [day, setDay] = useState(startLocal ? startLocal.slice(0, 10) : today);
  const [time, setTime] = useState(startLocal ? startLocal.slice(11, 16) : "");
  const [treatmentId, setTreatmentId] = useState(appointment?.treatmentId ?? "");
  const [staffId, setStaffId] = useState(appointment?.staffId ?? (ref.staff.filter((s) => s.active).length === 1 ? ref.staff.find((s) => s.active)!.id : ""));
  const [notes, setNotes] = useState(appointment?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<SavedAppointment | null>(null);

  const active = ref.treatments.filter((t) => t.active || t.id === treatmentId);
  const staff = ref.staff.filter((s) => s.active || s.id === staffId);
  const conferma = ref.templates.find((t) => t.key === "conferma") ?? null;
  const tomorrow = addDaysIso(today, 1);
  const after = addDaysIso(today, 2);

  const save = () => {
    const errs: Record<string, string> = {};
    if (!client) errs.clientId = "appointments.pickClient";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) errs.day = "errors.date";
    if (!/^\d{2}:\d{2}$/.test(time)) errs.time = "appointments.pickTime";
    if (Object.keys(errs).length) return setErrors(errs);
    start(async () => {
      const t = ref.treatments.find((x) => x.id === treatmentId);
      const r = await saveAppointment(appointment?.id ?? null, {
        clientId: client!.id,
        startsAt: `${day}T${time}`,
        durationMin: t?.durationMin ?? appointment?.durationMin ?? 60,
        treatmentId,
        staffId,
        notes,
      });
      if (!r.ok) {
        setErrors("fields" in r && r.fields ? r.fields : {});
        if (!("fields" in r) || !r.fields) toast(r.error, { tone: "bad" });
        return;
      }
      router.refresh();
      if (appointment) {
        toast("appointments.updated");
        onClose();
      } else setDone(r);
    });
  };

  if (done) {
    return (
      <Sheet open={open} onClose={onClose} title="appointments.new">
        <div className="space-y-5 py-2">
          <p className="flex items-center gap-2 text-[18px] font-medium text-ok">
            <Check size={22} strokeWidth={1.8} aria-hidden="true" />
            <T k="appointments.saved" variant="inline" />
          </p>
          <p className="text-[16px]">
            <span className="font-medium">{client?.name}</span> · <span className="num">{fmtDayLabel(`${day}T12:00:00`, mode)} {time}</span>
          </p>
          {done.phoneE164 && conferma ? (
            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="mb-3 text-[15px]"><T k="appointments.sendConfirmQuestion" /></p>
              <WaButton phone={done.phoneE164} template={conferma} variant="big" vars={{ nome: done.firstName, data: itDate(day), ora: time, centro: ref.centerName }} />
            </div>
          ) : null}
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="lg" onClick={onClose} className="flex-1"><T k="common.done" /></Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => {
                setDone(null);
                setClient(null);
                setTime("");
                setNotes("");
                setErrors({});
              }}
            >
              <T k="appointments.another" />
            </Button>
          </div>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={appointment ? "appointments.edit" : "appointments.new"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" size="lg" onClick={save} disabled={pending} icon={<CalendarCheck size={19} strokeWidth={1.6} />}>
            <T k={pending ? "common.saving" : "appointments.save"} />
          </Button>
        </div>
      }
    >
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        {/* 1. Chi viene */}
        <section>
          <h3 className="mb-2 text-[16px] font-semibold"><T k="appointments.step.who" variant="inline" /></h3>
          <ClientPicker label="" value={client} onChange={(c) => { setClient(c); setErrors((e) => ({ ...e, clientId: "" })); }} />
          {!client ? (
            <button
              type="button"
              onClick={() => openNewClient({ onCreated: (id, name) => setClient({ id, name }) })}
              className="mt-2 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-[14px] font-medium text-pine-ink hover:bg-pine-soft"
            >
              <UserPlus size={17} strokeWidth={1.6} aria-hidden="true" />
              <T k="appointments.newClient" variant="inline" />
            </button>
          ) : null}
          {errors.clientId ? <p className="mt-1.5 text-[13px] text-bad" role="alert"><T k={errors.clientId} variant="inline" /></p> : null}
        </section>

        {/* 2. Che giorno */}
        <section>
          <h3 className="mb-2 text-[16px] font-semibold"><T k="appointments.step.day" variant="inline" /></h3>
          <div role="radiogroup" className="grid grid-cols-3 gap-2">
            {[
              { iso: today, k: "appointments.today" },
              { iso: tomorrow, k: "appointments.tomorrow" },
              { iso: after, k: "appointments.afterTomorrow" },
            ].map((d) => (
              <Chip key={d.iso} active={day === d.iso} onClick={() => setDay(d.iso)}>
                <T k={d.k} className="items-center" />
              </Chip>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <Input type="date" aria-label={tb("appointments.otherDay")} value={day} min={appointment ? undefined : today} onChange={(e) => setDay(e.target.value)} className="!w-[11.5rem]" error={errors.day} />
            <span className="num text-[14px] text-ink-2">{fmtDayLabel(`${day}T12:00:00`, mode)}</span>
          </div>
        </section>

        {/* 3. A che ora */}
        <section>
          <h3 className="mb-2 text-[16px] font-semibold"><T k="appointments.step.time" variant="inline" /></h3>
          <div role="radiogroup" className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {HOURS.map((h) => (
              <Chip key={h} active={time === h} onClick={() => { setTime(h); setErrors((e) => ({ ...e, time: "" })); }}>
                <span className="num text-[15px]">{h}</span>
              </Chip>
            ))}
          </div>
          <div className="mt-2 flex items-center gap-3">
            <label className="text-[13px] text-ink-2" htmlFor="appt-time"><T k="appointments.otherTime" variant="inline" /></label>
            <Input id="appt-time" type="time" step={900} value={time} onChange={(e) => { setTime(e.target.value); setErrors((x) => ({ ...x, time: "" })); }} className="!w-[8.5rem]" />
          </div>
          {errors.time ? <p className="mt-1.5 text-[13px] text-bad" role="alert"><T k={errors.time} variant="inline" /></p> : null}
        </section>

        {/* 4. Che trattamento (facoltativo) */}
        <section>
          <h3 className="mb-2 text-[16px] font-semibold">
            <T k="appointments.step.treatment" variant="inline" /> <span className="text-[12px] font-normal text-it"><T k="common.optional" variant="compact" /></span>
          </h3>
          <div role="radiogroup" aria-label={tb("fields.treatment")} className="grid grid-cols-2 gap-2">
            {active.map((t) => (
              <Chip key={t.id} active={treatmentId === t.id} onClick={() => setTreatmentId(treatmentId === t.id ? "" : t.id)}>
                <Bi zh={t.nameZh} it={t.nameIt} className="text-[14px] leading-snug" />
                <span className="num mt-0.5 block text-[12px] opacity-80">{t.durationMin}′</span>
              </Chip>
            ))}
          </div>
        </section>

        {/* 5. Con chi (facoltativo) */}
        {staff.length > 1 ? (
          <section>
            <h3 className="mb-2 text-[16px] font-semibold">
              <T k="appointments.step.staff" variant="inline" /> <span className="text-[12px] font-normal text-it"><T k="common.optional" variant="compact" /></span>
            </h3>
            <div role="radiogroup" className="flex flex-wrap gap-2">
              {staff.map((s) => (
                <Chip key={s.id} active={staffId === s.id} onClick={() => setStaffId(staffId === s.id ? "" : s.id)}>
                  <span className="inline-flex items-center gap-2">
                    <span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                    {s.name}
                  </span>
                </Chip>
              ))}
            </div>
          </section>
        ) : null}

        <Textarea label="fields.notes" hint="common.optional" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={1000} />
      </form>
    </Sheet>
  );
}
