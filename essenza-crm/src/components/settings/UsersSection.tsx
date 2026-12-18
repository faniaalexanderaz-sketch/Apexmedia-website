"use client";
import { Fingerprint, Pencil, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { Input, Select, Switch } from "@/components/ui/Field";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { createUser, updateUser } from "@/lib/actions/settings";
import { ROLES, type Role } from "@/lib/enums";
import { fmtDate } from "@/lib/format";

export type UserRow = { id: string; name: string; email: string; role: string; active: boolean; createdAt: string; passkeys: number };

/** Utenti: solo l'admin (Apex Media) li crea e li gestisce. */
export function UsersSection({ users }: { users: UserRow[] }) {
  const { mode, tb } = useLang();
  const [edit, setEdit] = useState<UserRow | "new" | null>(null);
  return (
    <section aria-labelledby="s-us">
      <SectionTitle k="settings.users" count={users.length} id="s-us">
        <Button size="sm" variant="primary" icon={<Plus size={15} strokeWidth={1.5} />} onClick={() => setEdit("new")}>
          <T k="users.new" variant="compact" />
        </Button>
      </SectionTitle>
      <p className="mb-4 text-[14px] text-ink-2"><T k="users.hint" /></p>
      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
        {users.map((u) => (
          <li key={u.id} className={`flex flex-wrap items-center gap-x-3 gap-y-1 py-2 pl-4 pr-1 ${u.active ? "" : "opacity-55"}`}>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium">{u.name}</p>
              <p className="truncate text-[13px] text-ink-2">{u.email}</p>
            </div>
            <span className="text-[13px]"><T k={`roles.${u.role}`} variant="compact" /></span>
            <span className="inline-flex items-center gap-1 text-[12.5px] text-it" title={tb("users.passkeysCount", { n: u.passkeys })}>
              <Fingerprint size={14} strokeWidth={1.5} aria-hidden="true" />
              <span className="num">{u.passkeys}</span>
            </span>
            <span className="num hidden text-[12.5px] text-it sm:inline">{fmtDate(u.createdAt, mode)}</span>
            {!u.active ? <span className="text-[12.5px] text-bad"><T k="users.disabled" variant="compact" /></span> : null}
            <IconButton label={tb("common.edit")} onClick={() => setEdit(u)}><Pencil size={16} strokeWidth={1.5} /></IconButton>
          </li>
        ))}
      </ul>
      {edit ? <UserSheet u={edit === "new" ? null : edit} onClose={() => setEdit(null)} /> : null}
    </section>
  );
}

function UserSheet({ u, onClose }: { u: UserRow | null; onClose: () => void }) {
  const { user: me } = useApp();
  const [f, setF] = useState({ name: u?.name ?? "", email: u?.email ?? "", role: (u?.role ?? "titolare") as Role, active: u?.active ?? true, password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const { tb } = useLang();
  const toast = useToast();
  const router = useRouter();
  const self = u?.id === me.id;

  const save = () =>
    start(async () => {
      const r = u ? await updateUser(u.id, { name: f.name, role: f.role, active: f.active, password: f.password || undefined }) : await createUser({ name: f.name, email: f.email, role: f.role, password: f.password });
      if (!r.ok) {
        if ("fields" in r && r.fields) setErrors(r.fields);
        else toast(r.error, { tone: "bad" });
        return;
      }
      toast(u ? "common.saved" : "users.created");
      onClose();
      router.refresh();
    });

  return (
    <Sheet
      open
      onClose={onClose}
      title={u ? "users.edit" : "users.new"}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}><T k="common.cancel" /></Button>
          <Button variant="primary" onClick={save} disabled={pending}><T k={pending ? "common.saving" : "common.save"} /></Button>
        </div>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Input label="users.name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} error={errors.name} data-autofocus />
        <Input label="fields.email" type="email" autoComplete="off" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} error={errors.email} disabled={!!u} />
        <Select label="users.roleLabel" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })} disabled={self} hint="users.roleHint">
          {ROLES.map((r) => (
            <option key={r} value={r}>{tb(`roles.${r}`)}</option>
          ))}
        </Select>
        <Input label={u ? "users.newPassword" : "users.password"} type="text" autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} error={errors.password} hint={u ? "users.newPasswordHint" : "profile.passwordHint"} className="font-mono" />
        {u && !self ? <Switch checked={f.active} onChange={(v) => setF({ ...f, active: v })} label={<T k="users.active" variant="stack" />} /> : null}
      </form>
    </Sheet>
  );
}
