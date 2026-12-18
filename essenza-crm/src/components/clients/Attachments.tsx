"use client";
import { FileText, ImageIcon, Paperclip, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { Button, IconButton } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Confirm";
import { useToast } from "@/components/ui/Toast";
import { deleteAttachment } from "@/lib/actions/attachments";
import { fmtDate } from "@/lib/format";

type File = { id: string; name: string; contentType: string | null; size: number | null; createdAt: string };

/** Allegati privati (foto, consensi firmati). Si aprono solo da utenti collegati. */
export function Attachments({ clientId, files, enabled }: { clientId: string; files: File[]; enabled: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [, start] = useTransition();
  const { mode, tb } = useLang();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();

  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(list)) {
        const body = new FormData();
        body.set("clientId", clientId);
        body.set("file", file);
        const res = await fetch("/api/allegati", { method: "POST", body });
        const out = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) toast(out.error ?? "errors.generic", { tone: "bad" });
      }
      toast("files.uploaded");
      router.refresh();
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };

  return (
    <section aria-labelledby="files-title">
      <SectionTitle k="files.title" count={files.length} id="files-title">
        {enabled ? (
          <Button size="sm" variant="secondary" icon={<Paperclip size={15} strokeWidth={1.5} />} onClick={() => input.current?.click()} disabled={busy}>
            <T k={busy ? "files.uploading" : "files.add"} variant="compact" />
          </Button>
        ) : null}
      </SectionTitle>
      <input ref={input} type="file" className="sr-only" accept="image/*,application/pdf" multiple onChange={(e) => upload(e.target.files)} aria-label={tb("files.add")} tabIndex={-1} />
      {!enabled ? (
        <p className="text-[13px] text-it"><T k="files.disabled" variant="inline" /></p>
      ) : files.length === 0 ? (
        <p className="text-[14px] text-ink-2"><T k="files.empty" variant="inline" /></p>
      ) : (
        <ul className="divide-y divide-line">
          {files.map((f) => (
            <li key={f.id} className="flex items-center gap-3 py-2">
              {f.contentType?.startsWith("image/") ? <ImageIcon size={18} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden="true" /> : <FileText size={18} strokeWidth={1.5} className="shrink-0 text-ink-2" aria-hidden="true" />}
              <a href={`/api/allegati?id=${f.id}`} target="_blank" rel="noopener" className="min-w-0 flex-1 truncate text-[14px] underline-offset-2 hover:underline">{f.name}</a>
              <span className="num shrink-0 text-[12px] text-it">{fmtDate(f.createdAt, mode)}</span>
              <IconButton
                label={tb("common.delete")}
                className="hover:!text-bad"
                onClick={async () => {
                  if (!(await confirm({ title: "files.deleteConfirm", body: "common.cannotUndo", confirm: "common.delete", danger: true }))) return;
                  start(async () => {
                    const r = await deleteAttachment(f.id);
                    if (!r.ok) toast(r.error, { tone: "bad" });
                    router.refresh();
                  });
                }}
              >
                <Trash2 size={16} strokeWidth={1.5} />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
