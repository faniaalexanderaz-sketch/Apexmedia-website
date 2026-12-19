"use client";
import { Fingerprint } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { LangProvider, useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { LangSwitch } from "@/components/shell/LangSwitch";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { authClient } from "@/lib/auth-client";
import type { LangMode } from "@/lib/enums";

type Demo = { users: { email: string; role: string; name: string }[]; password: string } | null;

export function LoginForm({ initialLang, demo, noDatabase }: { initialLang: LangMode; demo: Demo; noDatabase?: boolean }) {
  return (
    <LangProvider initial={initialLang} persist={false}>
      {noDatabase ? <NoDatabase /> : <Inner demo={demo} />}
    </LangProvider>
  );
}

/** Produzione senza database: nessun accesso finché Apex Media non collega Neon. */
function NoDatabase() {
  return (
    <main className="pt-safe pb-safe flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-[420px]">
        <h1 className="text-[26px] font-semibold tracking-tight">Essenza d&apos;Oriente</h1>
        <p lang="zh-CN" className="mt-1 text-[13px] tracking-[0.25em] text-brass-ink">东方之心养生馆</p>
        <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[17px] font-semibold"><T k="setup.noDbTitle" /></h2>
          <p className="mt-2 text-[14.5px] text-ink-2"><T k="setup.noDbBody" /></p>
        </div>
      </div>
    </main>
  );
}

function Inner({ demo }: { demo: Demo }) {
  const router = useRouter();
  const { tb } = useLang();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const done = () => {
    router.replace("/");
    router.refresh();
  };

  const withPasskey = () =>
    start(async () => {
      setError(null);
      const r = await authClient.signIn.passkey();
      if (r?.error) setError("auth.passkeyFailed");
      else done();
    });

  const withPassword = (e?: React.FormEvent, creds?: { email: string; password: string }) => {
    e?.preventDefault();
    start(async () => {
      setError(null);
      const r = await authClient.signIn.email({ email: (creds?.email ?? email).trim(), password: creds?.password ?? password, rememberMe: true });
      if (r.error) setError(r.error.status === 429 ? "auth.tooMany" : "auth.wrongCredentials");
      else done();
    });
  };

  return (
    <main className="pt-safe pb-safe flex min-h-dvh items-center justify-center px-5 py-10">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[26px] font-semibold tracking-tight">Essenza d&apos;Oriente</h1>
            <p lang="zh-CN" className="mt-1 text-[13px] tracking-[0.25em] text-brass-ink">东方之心养生馆</p>
          </div>
        </div>

        <Button variant="primary" size="lg" className="w-full" onClick={withPasskey} disabled={pending} icon={<Fingerprint size={20} strokeWidth={1.5} />}>
          <T k="auth.withPasskey" />
        </Button>

        <div className="my-6 flex items-center gap-3 text-[12px] text-it">
          <span className="h-px flex-1 bg-line" />
          <T k="auth.or" variant="inline" />
          <span className="h-px flex-1 bg-line" />
        </div>

        <form onSubmit={withPassword} className="space-y-4">
          <Input label="fields.email" type="email" inputMode="email" autoComplete="username webauthn" value={email} onChange={(e) => setEmail(e.target.value)} required autoCapitalize="none" />
          <Input label="auth.password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error ? (
            <p className="rounded-md bg-bad-soft px-3 py-2.5 text-[14px] text-bad" role="alert">
              <T k={error} variant="inline" />
            </p>
          ) : null}
          <Button type="submit" variant="secondary" size="lg" className="w-full" disabled={pending}>
            <T k={pending ? "auth.signingIn" : "auth.signIn"} />
          </Button>
        </form>

        {demo ? (
          <section className="mt-8 rounded-md border border-line bg-brass-soft/60 p-4">
            <h2 className="text-[14px] font-medium text-brass-ink"><T k="auth.demoTitle" variant="inline" /></h2>
            <ul className="mt-3 space-y-2">
              {demo.users.map((u) => (
                <li key={u.email}>
                  <button
                    type="button"
                    className="flex min-h-11 w-full items-center justify-between gap-3 rounded-full border border-line bg-surface px-4 text-left text-[14px] hover:border-line-strong"
                    onClick={() => withPassword(undefined, { email: u.email, password: demo.password })}
                    disabled={pending}
                  >
                    <span className="truncate">{u.name}</span>
                    <T k={`roles.${u.role}`} variant="compact" className="shrink-0 text-[12px] text-ink-2" />
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[12px] text-it"><T k="auth.demoHint" variant="inline" /></p>
          </section>
        ) : null}

        <div className="mt-10 flex justify-center">
          <LangSwitch />
        </div>
        <p className="sr-only">{tb("auth.title")}</p>
      </div>
    </main>
  );
}
