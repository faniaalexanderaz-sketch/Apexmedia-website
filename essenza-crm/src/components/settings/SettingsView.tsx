"use client";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { DataSection } from "./DataSection";
import { ProfileSection, type PasskeyRow } from "./ProfileSection";
import { StaffSection } from "./StaffSection";
import { TemplatesSection, type TemplateRow } from "./TemplatesSection";
import { TreatmentsSection } from "./TreatmentsSection";
import { UsersSection, type UserRow } from "./UsersSection";
import type { BackupInfo } from "@/lib/server/backup";

export type SettingsTab = "profilo" | "listino" | "operatrici" | "messaggi" | "utenti" | "dati";

export function SettingsView({ tab, tabs, passkeys, templates, users, backups, blob }: { tab: SettingsTab; tabs: SettingsTab[]; passkeys: PasskeyRow[]; templates: TemplateRow[]; users: UserRow[]; backups: BackupInfo[]; blob: boolean }) {
  const { tb } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className="space-y-6">
      <h1 className="text-[26px] font-semibold tracking-tight"><T k="nav.settings" /></h1>
      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)] lg:gap-10">
        <nav aria-label={tb("nav.settings")} className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
          <ul className="flex gap-1 lg:flex-col">
            {tabs.map((t) => (
              <li key={t}>
                <button
                  type="button"
                  aria-current={tab === t ? "page" : undefined}
                  onClick={() => router.push(t === "profilo" ? pathname : `${pathname}?sez=${t}`)}
                  className={`flex min-h-11 w-full items-center whitespace-nowrap rounded-full px-4 text-left text-[14.5px] ${tab === t ? "bg-pine-soft font-medium text-pine-ink" : "text-ink-2 hover:bg-sunk hover:text-ink"}`}
                >
                  <T k={`settings.tab.${t}`} variant="compact" />
                </button>
              </li>
            ))}
            <li>
              <Link href="/guida" className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14.5px] text-ink-2 hover:bg-sunk hover:text-ink">
                <T k="nav.guide" variant="compact" />
                <ExternalLink size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[14.5px] text-ink-2 hover:bg-sunk hover:text-ink">
                <T k="settings.tab.privacy" variant="compact" />
                <ExternalLink size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </nav>
        <div className="min-w-0 max-w-3xl">
          {tab === "profilo" ? <ProfileSection passkeys={passkeys} /> : null}
          {tab === "listino" ? <TreatmentsSection /> : null}
          {tab === "operatrici" ? <StaffSection /> : null}
          {tab === "messaggi" ? <TemplatesSection templates={templates} /> : null}
          {tab === "utenti" ? <UsersSection users={users} /> : null}
          {tab === "dati" ? <DataSection backups={backups} blob={blob} /> : null}
        </div>
      </div>
    </div>
  );
}
