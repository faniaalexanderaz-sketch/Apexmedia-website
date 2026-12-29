"use client";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ClientPicker, type PickedClient } from "@/components/clients/ClientPicker";
import { T } from "@/components/i18n/T";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { setBirthDate } from "@/lib/actions/birthdays";

/** Aggiunge il compleanno a un cliente che c'è già: si sceglie il cliente, si mette la data. */
export function AddBirthdaySheet({ open, onClose, initialClient }: { open: boolean; onClose: () => void; initialClient?: PickedClient }) {
  const [client, setClient] = useState<PickedClient | null>(initialClient ?? null);
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  const save = () => {
    if (!client) return setError("birthdays.pickClient");
    if (!date) return setError("errors.date");
    start(async () => {
      const r = await setBirthDate(client.id, date);
      if (!r.ok) return setError(("fields" in r && r.fields?.birthDate) || r.error || "errors.generic");
      toast("birthdays.saved", { v: { name: client.name } });
      router.refresh();
      // resta aperto per aggiungerne un altro
      setClient(null);
      setDate("");
      setError(null);
    });
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="birthdays.add"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.done" /></Button>
          <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
        </div>
      }
    >
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <p className="text-[14px] text-ink-2"><T k="birthdays.addHint" /></p>
        <ClientPicker label="fields.client" value={client} onChange={(c) => { setClient(c); setError(null); }} />
        <Input label="fields.birthDate" type="date" value={date} onChange={(e) => { setDate(e.target.value); setError(null); }} max={new Date().toISOString().slice(0, 10)} className="!w-[11rem]" />
        {error ? <p className="text-[14px] text-bad" role="alert"><T k={error} /></p> : null}
      </form>
    </Sheet>
  );
}
