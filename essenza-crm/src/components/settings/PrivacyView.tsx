"use client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Bi, T } from "@/components/i18n/T";
import { PRIVACY } from "@/content/privacy";

export function PrivacyView() {
  return (
    <article className="max-w-2xl space-y-8">
      <div>
        <Link href="/impostazioni" className="mb-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] text-ink-2 hover:text-ink">
          <ArrowLeft size={16} strokeWidth={1.5} aria-hidden="true" />
          <T k="nav.settings" variant="inline" />
        </Link>
        <h1 className="text-[26px] font-semibold tracking-tight"><Bi zh="隐私与客户信息" it="Privacy e dati dei clienti" /></h1>
        <p className="mt-2 text-[14.5px] text-ink-2">
          <Bi zh="使用系统时要遵守的规则（欧盟 GDPR）。" it="Le regole da seguire quando usi il gestionale (GDPR europeo)." />
        </p>
      </div>
      {PRIVACY.map((b, i) => (
        <section key={i} aria-labelledby={`pv-${i}`}>
          <h2 id={`pv-${i}`} className="mb-3 border-b border-line pb-2 text-[17px] font-semibold tracking-tight">
            <Bi zh={b.title[0]} it={b.title[1]} />
          </h2>
          <ul className="space-y-3">
            {b.items.map(([zh, it], j) => (
              <li key={j} className="flex gap-3 text-[15px] leading-relaxed">
                <span className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-brass" aria-hidden="true" />
                <Bi zh={zh} it={it} />
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="border-t border-line pt-4 text-[12.5px] text-it">
        <Bi zh="这是内部使用说明，不是法律意见。给客户签的隐私声明请让顾问检查。" it="Guida interna, non consulenza legale. L'informativa da far firmare ai clienti va verificata da un consulente." />
      </p>
    </article>
  );
}
