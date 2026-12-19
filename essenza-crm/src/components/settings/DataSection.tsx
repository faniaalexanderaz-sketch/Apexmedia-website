"use client";
import { Camera, Download, FileUp, HardDriveDownload, RotateCcw, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, LinkButtonClass } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { previewImport, runImport } from "@/lib/actions/import";
import { IMPORT_FIELDS, type ImportField, type Mapping } from "@/lib/import-fields";
import { fmtDateTime, fmtNumber } from "@/lib/format";
import type { BackupInfo } from "@/lib/server/backup";

const KINDS = ["clienti", "visite", "buoni"] as const;

export function DataSection({ backups, blob }: { backups: BackupInfo[]; blob: boolean }) {
  const { user } = useApp();
  return (
    <div className="space-y-10">
      <ExportBlock />
      <ImportBlock />
      {user.role === "admin" ? <BackupBlock backups={backups} blob={blob} /> : null}
    </div>
  );
}

function ExportBlock() {
  const { tb } = useLang();
  return (
    <section aria-labelledby="s-exp">
      <SectionTitle k="data.export" id="s-exp" />
      <p className="mb-4 text-[14px] text-ink-2"><T k="data.exportHint" /></p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {KINDS.map((k) => (
          <li key={k} className="flex flex-wrap items-center gap-2 px-4 py-2">
            <span className="min-w-0 flex-1 text-[15px]"><T k={`data.kind.${k}`} variant="inline" /></span>
            <a href={`/api/export?tipo=${k}&formato=xlsx`} className={LinkButtonClass("secondary", "sm")} aria-label={`${tb(`data.kind.${k}`)} · Excel`} download>
              <Download size={15} strokeWidth={1.5} aria-hidden="true" /> Excel
            </a>
            <a href={`/api/export?tipo=${k}&formato=csv`} className={LinkButtonClass("ghost", "sm")} aria-label={`${tb(`data.kind.${k}`)} · CSV`} download>
              CSV
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

type Preview = { headers: string[]; sample: string[][]; total: number; mapping: Mapping };
type Summary = { created: number; updated: number; duplicates: { row: number; name: string; reason: string }[]; errors: { row: number; name: string; reason: string }[] };

function ImportBlock() {
  const { tb, mode } = useLang();
  const toast = useToast();
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [mapping, setMapping] = useState<Mapping>({});
  const [summary, setSummary] = useState<Summary | null>(null);
  const [pending, start] = useTransition();

  const reset = () => {
    setFile(null);
    setPreview(null);
    setSummary(null);
    setMapping({});
    if (input.current) input.current.value = "";
  };

  const choose = (f: File | null) => {
    if (!f) return;
    setSummary(null);
    setFile(f);
    const fd = new FormData();
    fd.set("file", f);
    start(async () => {
      const r = await previewImport(fd);
      if (!r.ok) {
        toast(r.error, { tone: "bad" });
        reset();
        return;
      }
      setPreview({ headers: r.headers, sample: r.sample, total: r.total, mapping: r.mapping });
      setMapping(r.mapping);
    });
  };

  const fieldFor = (col: number): ImportField | "" => (Object.entries(mapping).find(([, c]) => c === col)?.[0] as ImportField | undefined) ?? "";
  const setCol = (col: number, field: ImportField | "") => {
    const next: Mapping = {};
    for (const [f, c] of Object.entries(mapping) as [ImportField, number][]) if (c !== col && f !== field) next[f] = c;
    if (field) next[field] = col;
    setMapping(next);
  };
  const hasName = mapping.fullName !== undefined || mapping.firstName !== undefined;

  const run = () => {
    if (!file) return;
    const fd = new FormData();
    fd.set("file", file);
    start(async () => {
      const r = await runImport(fd, mapping);
      if (!r.ok) return toast(r.error, { tone: "bad" });
      setSummary({ created: r.created, updated: r.updated, duplicates: r.duplicates, errors: r.errors });
      setPreview(null);
      setFile(null);
      if (input.current) input.current.value = "";
      router.refresh();
    });
  };

  return (
    <section aria-labelledby="s-imp">
      <SectionTitle k="data.import" id="s-imp" />
      <p className="mb-4 text-[14px] text-ink-2"><T k="data.importHint" /></p>
      <Link href="/clienti/foto" className={`${LinkButtonClass("secondary", "md")} mb-4`}>
        <Camera size={16} strokeWidth={1.5} aria-hidden="true" /> <T k="photo.fromSettings" variant="inline" />
      </Link>

      <input ref={input} type="file" accept=".csv,.xlsx,.txt,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" id="import-file" onChange={(e) => choose(e.target.files?.[0] ?? null)} />
      {!preview ? (
        <label
          htmlFor="import-file"
          className="flex min-h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-surface px-4 py-6 text-center hover:border-pine focus-within:border-pine"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            choose(e.dataTransfer.files?.[0] ?? null);
          }}
        >
          <FileUp size={22} strokeWidth={1.5} className="text-pine" aria-hidden="true" />
          <span className="text-[15px]"><T k={pending ? "data.reading" : "data.chooseFile"} /></span>
          <span className="text-[12.5px] text-it"><T k="data.fileTypes" variant="inline" /></span>
        </label>
      ) : (
        <div className="space-y-4">
          <p className="text-[14px]">
            <span className="font-medium">{file?.name}</span>
            <span className="text-ink-2"> · </span>
            <T k="data.rowsFound" v={{ n: fmtNumber(preview.total, mode) }} variant="inline" />
          </p>
          <p className="text-[13.5px] text-ink-2"><T k="data.mapHint" /></p>
          <div className="overflow-x-auto rounded-lg border border-line bg-surface">
            <table className="min-w-full text-[13px]">
              <thead>
                <tr className="border-b border-line bg-sunk">
                  {preview.headers.map((h, i) => (
                    <th key={i} scope="col" className="min-w-[10rem] px-2 py-2 text-left align-top font-medium">
                      <span className="mb-1 block truncate text-ink-2">{h || `#${i + 1}`}</span>
                      <select
                        value={fieldFor(i)}
                        onChange={(e) => setCol(i, e.target.value as ImportField | "")}
                        aria-label={`${tb("data.columnFor")} ${h || i + 1}`}
                        className={`h-10 w-full rounded-full border bg-paper px-3 text-[16px] ${fieldFor(i) ? "border-pine text-ink" : "border-line text-ink-2"}`}
                      >
                        <option value="">{tb("data.ignore")}</option>
                        {IMPORT_FIELDS.map((f) => (
                          <option key={f} value={f}>{tb(`import.field.${f}`)}</option>
                        ))}
                      </select>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.sample.map((r, ri) => (
                  <tr key={ri} className="border-b border-line last:border-0">
                    {preview.headers.map((_, ci) => (
                      <td key={ci} className={`max-w-[14rem] truncate px-2 py-1.5 ${fieldFor(ci) ? "text-ink" : "text-it"}`}>{r[ci] ?? ""}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!hasName ? <p className="text-[13.5px] text-bad" role="alert"><T k="import.needName" /></p> : null}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={reset} disabled={pending}><T k="common.cancel" /></Button>
            <Button variant="primary" icon={<Upload size={16} strokeWidth={1.5} />} onClick={run} disabled={pending || !hasName}>
              <T k={pending ? "data.importing" : "data.importN"} v={{ n: fmtNumber(preview.total, mode) }} variant="inline" />
            </Button>
          </div>
        </div>
      )}

      {summary ? (
        <div className="mt-4 space-y-3 rounded-lg border border-line bg-surface p-4" role="status">
          <p className="text-[15px] font-medium"><T k="data.summaryCreated" v={{ n: fmtNumber(summary.created, mode) }} /></p>
          {summary.updated ? <p className="text-[14px] text-ok"><T k="data.summaryBirthdays" v={{ n: fmtNumber(summary.updated, mode) }} /></p> : null}
          <SkippedList title="data.summaryDuplicates" items={summary.duplicates} />
          <SkippedList title="data.summaryErrors" items={summary.errors} />
          <Button size="sm" variant="ghost" icon={<RotateCcw size={15} strokeWidth={1.5} />} onClick={reset}><T k="data.importAnother" variant="inline" /></Button>
        </div>
      ) : null}
    </section>
  );
}

export function SkippedList({ title, items }: { title: string; items: { row: number; name: string; reason: string }[] }) {
  const { tb } = useLang();
  if (!items.length) return null;
  return (
    <details className="text-[13.5px]">
      <summary className="min-h-9 cursor-pointer py-1 text-ink-2"><T k={title} v={{ n: items.length }} variant="inline" /></summary>
      <ul className="mt-1 max-h-64 space-y-0.5 overflow-y-auto">
        {items.slice(0, 300).map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className="num w-14 shrink-0 text-it">#{s.row}</span>
            <span className="min-w-0 flex-1 truncate">{s.name}</span>
            <span className="shrink-0 text-ink-2">{s.reason.startsWith("import.") ? tb(s.reason) : tb("import.reason.dupOf", { name: s.reason })}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}

function BackupBlock({ backups, blob }: { backups: BackupInfo[]; blob: boolean }) {
  const { mode } = useLang();
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <section aria-labelledby="s-bk">
      <SectionTitle k="data.backup" id="s-bk" />
      <p className="mb-4 text-[14px] text-ink-2"><T k="data.backupHint" /></p>
      {!blob ? <p className="mb-4 rounded-md border border-line bg-sunk px-3 py-2 text-[13.5px] text-ink-2"><T k="data.backupNoBlob" /></p> : null}
      <div className="mb-4 flex flex-wrap gap-2">
        <Button
          variant="primary"
          icon={<HardDriveDownload size={16} strokeWidth={1.5} />}
          disabled={!blob || pending}
          onClick={() =>
            start(async () => {
              const res = await fetch("/api/backup", { method: "POST" });
              const j = (await res.json().catch(() => ({}))) as { error?: string };
              if (!res.ok) return toast(j.error ?? "errors.generic", { tone: "bad" });
              toast("data.backupDone");
              router.refresh();
            })
          }
        >
          <T k={pending ? "data.backupRunning" : "data.backupNow"} variant="inline" />
        </Button>
        <a href="/api/backup?scarica=1" className={LinkButtonClass("secondary")} download>
          <Download size={16} strokeWidth={1.5} aria-hidden="true" /> <T k="data.backupDownload" variant="inline" />
        </a>
      </div>
      {backups.length ? (
        <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
          {backups.map((b) => (
            <li key={b.pathname} className="flex items-center gap-3 px-4 py-1.5">
              <span className="num min-w-0 flex-1 text-[14px]">{fmtDateTime(b.uploadedAt, mode)}</span>
              <span className="num text-[12.5px] text-it">{fmtNumber(Math.round(b.size / 1024), mode)} KB</span>
              <a href={`/api/backup?file=${encodeURIComponent(b.pathname)}`} className={LinkButtonClass("ghost", "sm")} download>
                <Download size={15} strokeWidth={1.5} aria-hidden="true" /><span className="sr-only">JSON</span>
              </a>
            </li>
          ))}
        </ul>
      ) : blob ? (
        <p className="text-[13.5px] text-it"><T k="data.backupNone" /></p>
      ) : null}
    </section>
  );
}
