"use client";
import { Fingerprint, KeyRound, LogOut, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { SectionTitle } from "@/components/common/Bits";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { useApp } from "@/components/shell/AppContext";
import { Button, IconButton } from "@/components/ui/Button";
import { useConfirm } from "@/components/ui/Confirm";
import { Input } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { saveTheme } from "@/lib/actions/profile";
import { changeOwnPassword, signOutOthers } from "@/lib/actions/settings";
import { authClient } from "@/lib/auth-client";
import { LANG_MODES } from "@/lib/enums";
import { fmtDate } from "@/lib/format";

export type PasskeyRow = { id: string; name: string | null; createdAt: string | null; deviceType: string };
type Theme = "light" | "dark" | "system";

function deviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/iPad/.test(ua)) return "iPad";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  return "Dispositivo";
}

export function ProfileSection({ passkeys }: { passkeys: PasskeyRow[] }) {
  const { mode, setMode, tb } = useLang();
  const { user } = useApp();
  const toast = useToast();
  const confirm = useConfirm();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [theme, setTheme] = useState<Theme>(user.theme as Theme);
  const [pw, setPw] = useState({ current: "", next: "", again: "" });
  const [pwErr, setPwErr] = useState<Record<string, string>>({});

  const pickTheme = (t: Theme) => {
    setTheme(t);
    const real = t === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t;
    document.documentElement.dataset.theme = real;
    void saveTheme(t);
  };

  const addPasskey = () =>
    start(async () => {
      const r = await authClient.passkey.addPasskey({ name: deviceName() });
      if (r && "error" in r && r.error) return toast("profile.passkeyFailed", { tone: "bad" });
      toast("profile.passkeyAdded");
      router.refresh();
    });

  const removePasskey = async (p: PasskeyRow) => {
    if (!(await confirm({ title: "profile.passkeyRemoveConfirm", body: "profile.passkeyRemoveBody", confirm: "common.remove", danger: true }))) return;
    start(async () => {
      const r = await authClient.passkey.deletePasskey({ id: p.id });
      if (r && "error" in r && r.error) return toast("errors.generic", { tone: "bad" });
      toast("profile.passkeyRemoved");
      router.refresh();
    });
  };

  const savePassword = () =>
    start(async () => {
      if (pw.next !== pw.again) return setPwErr({ again: "profile.passwordMismatch" });
      const r = await changeOwnPassword(pw.current, pw.next);
      if (!r.ok) {
        setPwErr("fields" in r && r.fields ? r.fields : {});
        if (!("fields" in r && r.fields)) toast(r.error, { tone: "bad" });
        return;
      }
      setPw({ current: "", next: "", again: "" });
      setPwErr({});
      toast("profile.passwordChanged");
    });

  return (
    <div className="space-y-10">
      <section aria-labelledby="p-lang">
        <SectionTitle k="profile.languageTitle" id="p-lang" />
        <div role="radiogroup" aria-labelledby="p-lang" className="grid gap-2 sm:grid-cols-3">
          {LANG_MODES.map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`min-h-20 rounded-lg border p-3 text-left ${mode === m ? "border-pine bg-pine-soft" : "border-line bg-surface hover:border-ink-2"}`}
            >
              <span className="block text-[15px] font-medium"><T k={`profile.lang.${m}`} variant="compact" /></span>
              <span className="mt-1 block text-[12.5px] leading-snug text-ink-2"><T k={`profile.lang.${m}Hint`} variant="compact" /></span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="p-theme">
        <SectionTitle k="profile.themeTitle" id="p-theme" />
        <div role="radiogroup" aria-labelledby="p-theme" className="inline-flex rounded-md border border-line bg-sunk/60 p-0.5">
          {(["light", "dark", "system"] as const).map((t) => (
            <button key={t} type="button" role="radio" aria-checked={theme === t} onClick={() => pickTheme(t)} className={`min-h-10 rounded-[5px] px-4 text-[14px] ${theme === t ? "bg-surface font-medium shadow-[0_0_0_1px_var(--line)]" : "text-ink-2"}`}>
              <T k={`profile.theme.${t}`} variant="compact" />
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="p-pk">
        <SectionTitle k="profile.passkeys" id="p-pk" />
        <p className="mb-4 text-[14px] text-ink-2"><T k="profile.passkeysHint" /></p>
        {passkeys.length ? (
          <ul className="mb-4 divide-y divide-line rounded-lg border border-line bg-surface">
            {passkeys.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-2">
                <Fingerprint size={18} strokeWidth={1.5} className="text-pine-ink" aria-hidden="true" />
                <span className="flex-1 text-[15px]">{p.name || "—"}</span>
                {p.createdAt ? <span className="num text-[13px] text-it">{fmtDate(p.createdAt, mode)}</span> : null}
                <IconButton label={tb("common.remove")} onClick={() => removePasskey(p)} className="hover:!text-bad">
                  <Trash2 size={16} strokeWidth={1.5} />
                </IconButton>
              </li>
            ))}
          </ul>
        ) : null}
        <Button variant="primary" onClick={addPasskey} disabled={pending} icon={<Fingerprint size={18} strokeWidth={1.5} />}>
          <T k="profile.passkeyAdd" />
        </Button>
      </section>

      <section aria-labelledby="p-pw">
        <SectionTitle k="profile.password" id="p-pw" />
        <form className="grid max-w-md gap-3" onSubmit={(e) => { e.preventDefault(); savePassword(); }}>
          <input type="text" name="username" autoComplete="username" value={user.email} readOnly hidden />
          <Input label="profile.currentPassword" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} error={pwErr.current} />
          <Input label="profile.newPassword" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} error={pwErr.next} hint="profile.passwordHint" />
          <Input label="profile.repeatPassword" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} error={pwErr.again} />
          <div>
            <Button type="submit" variant="secondary" disabled={pending || !pw.current || !pw.next} icon={<KeyRound size={17} strokeWidth={1.5} />}>
              <T k="profile.changePassword" variant="inline" />
            </Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="p-sess">
        <SectionTitle k="profile.sessions" id="p-sess" />
        <p className="mb-3 text-[14px] text-ink-2"><T k="profile.sessionsHint" /></p>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              start(async () => {
                const r = await signOutOthers();
                toast(r.ok ? "profile.othersSignedOut" : r.error, { tone: r.ok ? "ok" : "bad" });
              })
            }
          >
            <T k="profile.signOutOthers" variant="inline" />
          </Button>
          <Button
            variant="quiet"
            icon={<LogOut size={17} strokeWidth={1.5} />}
            onClick={async () => {
              await authClient.signOut();
              router.push("/login");
            }}
          >
            <T k="auth.logout" variant="inline" />
          </Button>
        </div>
      </section>
    </div>
  );
}
