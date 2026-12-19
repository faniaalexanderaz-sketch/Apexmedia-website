"use client";
import { Camera, Check, ImagePlus, Loader2, RotateCcw, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { SkippedList } from "@/components/settings/DataSection";
import { Button, IconButton, LinkButtonClass } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { readNotebookPhoto, savePhotoClients, type PhotoRow } from "@/lib/actions/photo-import";
import type { ImportSummary } from "@/lib/server/import-core";
import { fmtNumber } from "@/lib/format";

type Row = PhotoRow & { key: number; on: boolean };

/** Rimpicciolisce la foto nel telefono (lato lungo 2000 px, JPEG): più veloce da mandare, e così le foto HEIC dell'iPhone diventano JPEG. */
async function shrink(file: File): Promise<File> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const max = 2000;
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * k);
    const h = Math.round(img.naturalHeight * k);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, "image/jpeg", 0.85));
    if (!blob) throw new Error("toBlob");
    return new File([blob], "quaderno.jpg", { type: "image/jpeg" });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** ISO → come si scrive a mano: 12/03/1985, oppure 12/03 se l'anno non c'era */
function toItDate(iso: string) {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return "";
  return m[1] === "1900" ? `${m[3]}/${m[2]}` : `${m[3]}/${m[2]}/${m[1]}`;
}

let nextKey = 1;

export function PhotoImport({ ready }: { ready: boolean }) {
  const { tb, mode } = useLang();
  const toast = useToast();
  const router = useRouter();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [reading, setReading] = useState<{ done: number; total: number } | null>(null);
  const [summary, setSummary] = useState<ImportSummary | null>(null);
  const [saving, start] = useTransition();

  const read = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 10);
    setSummary(null);
    setReading({ done: 0, total: list.length });
    let found = 0;
    for (let i = 0; i < list.length; i++) {
      let small: File;
      try {
        small = await shrink(list[i]);
      } catch {
        toast("photo.badType", { tone: "bad" });
        setReading({ done: i + 1, total: list.length });
        continue;
      }
      const fd = new FormData();
      fd.set("photo", small);
      const r = await readNotebookPhoto(fd);
      setReading({ done: i + 1, total: list.length });
      if (!r.ok) {
        toast(r.error, { tone: "bad" });
        continue;
      }
      found += r.rows.length;
      setRows((prev) => [...prev, ...r.rows.map((x) => ({ ...x, birthDate: toItDate(x.birthDate), key: nextKey++, on: true }))]);
    }
    setReading(null);
    if (camera.current) camera.current.value = "";
    if (gallery.current) gallery.current.value = "";
    if (!found) toast("photo.noneFound", { tone: "bad" });
  };

  const edit = (key: number, patch: Partial<Row>) => setRows((prev) => prev.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const chosen = rows.filter((r) => r.on && (r.firstName.trim() || r.lastName.trim()));

  const save = () =>
    start(async () => {
      const r = await savePhotoClients(chosen.map(({ firstName, lastName, phone, birthDate, notes }) => ({ firstName, lastName, phone, birthDate, notes })));
      if (!r.ok) return toast(r.error, { tone: "bad" });
      setSummary({ created: r.created, updated: r.updated, duplicates: r.duplicates, errors: r.errors });
      setRows([]);
      router.refresh();
    });

  const busy = reading !== null || saving;

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-28">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight"><T k="photo.title" /></h1>
        <p className="mt-2 text-[15px] text-ink-2"><T k="photo.intro" /></p>
      </header>

      {!ready ? (
        <p className="rounded-lg border border-line bg-sunk px-4 py-3 text-[14.5px]" role="status"><T k="photo.notReady" /></p>
      ) : null}

      <input ref={camera} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => read(e.target.files)} />
      <input ref={gallery} type="file" accept="image/*" multiple className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => read(e.target.files)} />

      {reading ? (
        <div className="flex items-center gap-3 rounded-lg border border-line bg-surface px-4 py-5" role="status" aria-live="polite">
          <Loader2 size={22} strokeWidth={1.5} className="shrink-0 animate-spin text-pine" aria-hidden="true" />
          <div>
            <p className="text-[15px] font-medium"><T k="photo.reading" v={{ n: reading.done + 1, total: reading.total }} /></p>
            <p className="text-[13px] text-it"><T k="photo.readingHint" variant="inline" /></p>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant={rows.length ? "secondary" : "primary"} size="lg" className="min-h-16" icon={<Camera size={20} strokeWidth={1.5} />} disabled={!ready || busy} onClick={() => camera.current?.click()}>
            <T k={rows.length ? "photo.takeAnother" : "photo.take"} variant="inline" />
          </Button>
          <Button variant="secondary" size="lg" className="min-h-16" icon={<ImagePlus size={20} strokeWidth={1.5} />} disabled={!ready || busy} onClick={() => gallery.current?.click()}>
            <T k="photo.gallery" variant="inline" />
          </Button>
        </div>
      )}

      {summary ? (
        <div className="space-y-3 rounded-lg border border-line bg-surface p-4" role="status">
          <p className="flex items-center gap-2 text-[16px] font-medium">
            <Check size={18} strokeWidth={2} className="text-ok" aria-hidden="true" />
            <T k="data.summaryCreated" v={{ n: fmtNumber(summary.created, mode) }} variant="inline" />
          </p>
          {summary.updated ? <p className="text-[14px] text-ok"><T k="data.summaryBirthdays" v={{ n: fmtNumber(summary.updated, mode) }} /></p> : null}
          <SkippedList title="data.summaryDuplicates" items={summary.duplicates} />
          <SkippedList title="data.summaryErrors" items={summary.errors} />
          <Link href="/clienti" className={LinkButtonClass("secondary", "md")}>
            <Users size={16} strokeWidth={1.5} aria-hidden="true" /> <T k="photo.goClients" variant="inline" />
          </Link>
        </div>
      ) : null}

      {rows.length ? (
        <section aria-labelledby="photo-check" className="space-y-3">
          <h2 id="photo-check" className="text-[18px] font-semibold"><T k="photo.checkTitle" v={{ n: rows.length }} /></h2>
          <p className="text-[14px] text-ink-2"><T k="photo.checkHint" /></p>
          <ul className="space-y-3">
            {rows.map((r, i) => {
              const unsure = [r.firstName, r.lastName, r.phone, r.birthDate].some((x) => x.includes("?"));
              return (
                <li key={r.key} className={`rounded-lg border bg-surface p-3 ${r.on ? "border-line-strong" : "border-line opacity-55"}`}>
                  <div className="mb-2 flex items-center gap-2">
                    <label className="flex min-h-11 flex-1 cursor-pointer items-center gap-3">
                      <input type="checkbox" className="size-5 accent-[var(--pine)]" checked={r.on} onChange={(e) => edit(r.key, { on: e.target.checked })} />
                      <span className="num text-[13px] text-it">{i + 1}</span>
                      <span className="min-w-0 truncate text-[15px] font-medium">{`${r.firstName} ${r.lastName}`.trim() || "—"}</span>
                    </label>
                    {unsure ? <span className="shrink-0 rounded-full bg-[color-mix(in_srgb,var(--brass)_18%,transparent)] px-2.5 py-1 text-[12px]"><T k="photo.unsure" variant="inline" /></span> : null}
                    <IconButton label={tb("photo.remove")} onClick={() => setRows((prev) => prev.filter((x) => x.key !== r.key))}>
                      <Trash2 size={17} strokeWidth={1.5} />
                    </IconButton>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    <RowInput label="import.field.firstName" value={r.firstName} onChange={(v) => edit(r.key, { firstName: v })} />
                    <RowInput label="import.field.lastName" value={r.lastName} onChange={(v) => edit(r.key, { lastName: v })} />
                    <RowInput label="import.field.phone" value={r.phone} inputMode="tel" onChange={(v) => edit(r.key, { phone: v })} />
                    <RowInput label="photo.birthday" value={r.birthDate} placeholder="gg/mm/aaaa" inputMode="numeric" onChange={(v) => edit(r.key, { birthDate: v })} />
                  </div>
                  {r.notes ? <RowInput label="import.field.notes" value={r.notes} className="mt-2" onChange={(v) => edit(r.key, { notes: v })} /> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {rows.length ? (
        <div className="fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-30 px-4 lg:bottom-6 lg:left-auto lg:right-8">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-end gap-2 rounded-full border border-line bg-surface/95 p-2 shadow-lg">
            <Button variant="ghost" icon={<RotateCcw size={16} strokeWidth={1.5} />} disabled={busy} onClick={() => setRows([])}>
              <T k="common.cancel" variant="inline" />
            </Button>
            <Button variant="primary" size="lg" icon={<Check size={18} strokeWidth={2} />} disabled={busy || !chosen.length} onClick={save}>
              <T k={saving ? "data.importing" : "photo.addN"} v={{ n: fmtNumber(chosen.length, mode) }} variant="inline" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function RowInput({ label, value, onChange, placeholder, inputMode, className = "" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; inputMode?: "tel" | "numeric"; className?: string }) {
  const { tb } = useLang();
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="text-[12px] text-ink-2">{tb(label)}</span>
      <input className={`${controlClass} py-2 text-[15px]`} value={value} placeholder={placeholder} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
