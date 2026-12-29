"use client";
import { ChevronRight, FileSpreadsheet, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { CallButton, WaButton } from "@/components/common/Contact";
import { useApp } from "@/components/shell/AppContext";
import { Button, LinkButtonClass } from "@/components/ui/Button";
import { controlClass } from "@/components/ui/Field";
import { useDebounced } from "@/components/ui/useDebounced";
import { SOURCES } from "@/lib/enums";
import { daysBetween, fmtDate, fmtMoney } from "@/lib/format";
import { formatPhone } from "@/lib/phone";
import { searchTerms } from "@/lib/search";
import type { ClientRow } from "@/lib/server/queries";

type Sort = "name" | "last" | "spent" | "visits" | "newest" | "oldest";

function FilterSelect({ label, value, onChange, children }: { label: string; value: string; onChange: (v: string) => void; children: React.ReactNode }) {
  const { tb } = useLang();
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="text-[12px] text-ink-2"><T k={label} variant="inline" /></span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${controlClass} !py-2 text-[14px]`} aria-label={tb(label)}>
        {children}
      </select>
    </label>
  );
}

export function ClientsView({ rows, tags, archived }: { rows: ClientRow[]; tags: string[]; archived: boolean }) {
  const { mode, tb } = useLang();
  const { ref, openNewClient, canSeeMoney } = useApp();
  const router = useRouter();
  const [q, setQ] = useState("");
  const dq = useDebounced(q, 150);
  const [source, setSource] = useState("");
  const [tag, setTag] = useState("");
  const [staffId, setStaffId] = useState("");
  const [absent, setAbsent] = useState("");
  const [bday, setBday] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [sort, setSort] = useState<Sort>("name");
  const [showFilters, setShowFilters] = useState(false);
  const [limit, setLimit] = useState(150);
  const month = new Date().getMonth() + 1;

  const filtered = useMemo(() => {
    const terms = searchTerms(dq);
    const now = Date.now();
    const out = rows.filter((r) => {
      if (terms.length && !terms.every((t) => r.searchText.includes(t))) return false;
      if (source && r.source !== source) return false;
      if (tag && !r.tags.includes(tag)) return false;
      if (staffId && r.preferredStaffId !== staffId) return false;
      if (marketing && !r.marketingConsent) return false;
      if (bday && !(r.birthDate && Number(r.birthDate.slice(5, 7)) === month)) return false;
      if (absent && (!r.lastVisit || now - new Date(r.lastVisit).getTime() < Number(absent) * 86_400_000)) return false;
      return true;
    });
    const by: Record<Sort, (a: ClientRow, b: ClientRow) => number> = {
      name: (a, b) => a.lastName.localeCompare(b.lastName, "it") || a.firstName.localeCompare(b.firstName, "it"),
      last: (a, b) => (b.lastVisit ?? "").localeCompare(a.lastVisit ?? ""),
      spent: (a, b) => b.totalCents - a.totalCents,
      visits: (a, b) => b.visitCount - a.visitCount,
      newest: (a, b) => String(b.createdAt).localeCompare(String(a.createdAt)),
      oldest: (a, b) => String(a.createdAt).localeCompare(String(b.createdAt)),
    };
    return out.sort(by[sort]);
  }, [rows, dq, source, tag, staffId, marketing, bday, absent, sort, month]);

  const activeFilters = [source, tag, staffId, absent].filter(Boolean).length + (bday ? 1 : 0) + (marketing ? 1 : 0);
  const reset = () => {
    setSource("");
    setTag("");
    setStaffId("");
    setAbsent("");
    setBday(false);
    setMarketing(false);
  };

  const sortOptions: { v: Sort; k: string }[] = [
    { v: "name", k: "clients.sort.name" },
    { v: "last", k: "clients.sort.last" },
    ...(canSeeMoney ? [{ v: "spent" as Sort, k: "clients.sort.spent" }] : []),
    { v: "visits", k: "clients.sort.visits" },
    { v: "newest", k: "clients.sort.newest" },
    { v: "oldest", k: "clients.sort.oldest" },
  ];
  const quickSorts: { v: Sort; k: string }[] = [
    { v: "name", k: "clients.quick.name" },
    { v: "last", k: "clients.quick.last" },
    { v: "newest", k: "clients.quick.newest" },
    { v: "oldest", k: "clients.quick.oldest" },
    { v: "visits", k: "clients.quick.visits" },
  ];
  const showSince = sort === "newest" || sort === "oldest";

  return (
    <div>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight"><T k={archived ? "clients.archivedTitle" : "nav.clients"} /></h1>
          <p className="num mt-1 text-[13px] text-ink-2">
            <T k="clients.countShown" v={{ n: filtered.length, total: rows.length }} variant="inline" />
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canSeeMoney && !archived ? (
            <Link href="/impostazioni?sez=dati" className={LinkButtonClass("secondary", "md")}>
              <FileSpreadsheet size={18} strokeWidth={1.5} aria-hidden="true" />
              <T k="clients.importFile" />
            </Link>
          ) : null}
          <Button variant="quiet" size="sm" onClick={() => router.push(archived ? "/clienti" : "/clienti?archiviati=1")}>
            <T k={archived ? "clients.showActive" : "clients.showArchived"} variant="compact" />
          </Button>
          <Button variant="primary" onClick={() => openNewClient()} icon={<Plus size={18} strokeWidth={1.6} />}>
            <T k="clients.new" />
          </Button>
        </div>
      </header>

      <div className="sticky top-14 z-20 -mx-4 border-b border-line bg-paper/97 px-4 pb-3 pt-1 md:-mx-8 md:px-8 lg:top-0 lg:pt-3">
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={18} strokeWidth={1.5} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-2" aria-hidden="true" />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={tb("clients.searchPlaceholder")} aria-label={tb("clients.searchPlaceholder")} className={`${controlClass} pl-10`} autoComplete="off" />
          </div>
          <Button variant={activeFilters ? "primary" : "secondary"} onClick={() => setShowFilters((s) => !s)} aria-expanded={showFilters} icon={<SlidersHorizontal size={18} strokeWidth={1.5} />}>
            <span className="hidden sm:inline"><T k="clients.filters" variant="compact" /></span>
            {activeFilters ? <span className="num">{activeFilters}</span> : null}
          </Button>
        </div>
        <div role="radiogroup" aria-label={tb("clients.sortBy")} className="relative -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
          {quickSorts.map((o) => (
            <button
              key={o.v}
              type="button"
              role="radio"
              aria-checked={sort === o.v}
              onClick={() => setSort(o.v)}
              className={`min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[13.5px] transition-colors ${sort === o.v ? "on-pine border-pine bg-pine font-medium text-on-pine" : "border-line-strong bg-surface text-ink-2 hover:border-ink-2 hover:text-ink"}`}
            >
              <T k={o.k} variant="compact" />
            </button>
          ))}
        </div>
        {showFilters ? (
          <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
            <FilterSelect label="fields.source" value={source} onChange={setSource}>
              <option value="">{tb("common.all")}</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>{tb(`enum.source.${s}`)}</option>
              ))}
            </FilterSelect>
            <FilterSelect label="fields.tags" value={tag} onChange={setTag}>
              <option value="">{tb("common.all")}</option>
              {tags.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </FilterSelect>
            <FilterSelect label="fields.preferredStaff" value={staffId} onChange={setStaffId}>
              <option value="">{tb("common.all")}</option>
              {ref.staff.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </FilterSelect>
            <FilterSelect label="clients.absentFor" value={absent} onChange={setAbsent}>
              <option value="">{tb("common.all")}</option>
              {[30, 45, 60, 90, 180].map((d) => (
                <option key={d} value={d}>{tb("clients.moreThanDays", { n: d })}</option>
              ))}
            </FilterSelect>
            <FilterSelect label="clients.sortBy" value={sort} onChange={(v) => setSort(v as Sort)}>
              {sortOptions.map((o) => (
                <option key={o.v} value={o.v}>{tb(o.k)}</option>
              ))}
            </FilterSelect>
            <div className="flex flex-col justify-end gap-1">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[14px]">
                <input type="checkbox" checked={bday} onChange={(e) => setBday(e.target.checked)} className="size-5 accent-[var(--pine)]" />
                <T k="clients.birthdayThisMonth" variant="inline" />
              </label>
            </div>
            <div className="flex flex-col justify-end gap-1">
              <label className="flex min-h-11 cursor-pointer items-center gap-2 text-[14px]">
                <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="size-5 accent-[var(--pine)]" />
                <T k="consents.marketingShort" variant="inline" />
              </label>
            </div>
            {activeFilters ? (
              <button type="button" onClick={reset} className="col-span-2 inline-flex min-h-10 items-center gap-1 justify-self-start text-[13px] text-ink-2 hover:text-ink md:col-span-4 lg:col-span-7">
                <X size={15} strokeWidth={1.5} aria-hidden="true" />
                <T k="clients.resetFilters" variant="inline" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-start gap-3 py-10 text-ink-2">
          <T k={rows.length ? "clients.noMatch" : "clients.empty"} />
          <Button variant="primary" onClick={() => openNewClient(q && /^[\d\s+]+$/.test(q) ? { phone: q } : q ? { name: q } : undefined)}>
            <T k="clients.new" />
          </Button>
        </div>
      ) : (
        <>
          {/* Tabella (Mac) */}
          <table className="mt-2 hidden w-full border-collapse text-[14px] md:table">
            <thead>
              <tr className="border-b border-line text-left text-[12.5px] text-ink-2">
                <th scope="col" className="py-2.5 pr-3 font-medium"><button type="button" onClick={() => setSort("name")} className={sort === "name" ? "text-ink" : ""}><T k="clients.col.name" variant="compact" /></button></th>
                <th scope="col" className="py-2.5 pr-3 font-medium"><T k="clients.col.phone" variant="compact" /></th>
                <th scope="col" className="py-2.5 pr-3 font-medium"><button type="button" onClick={() => setSort("last")} className={sort === "last" ? "text-ink" : ""}><T k="clients.col.lastVisit" variant="compact" /></button></th>
                <th scope="col" className="py-2.5 pr-3 text-right font-medium"><button type="button" onClick={() => setSort("visits")} className={sort === "visits" ? "text-ink" : ""}><T k="clients.col.visits" variant="compact" /></button></th>
                {canSeeMoney ? <th scope="col" className="py-2.5 pr-3 text-right font-medium"><button type="button" onClick={() => setSort("spent")} className={sort === "spent" ? "text-ink" : ""}><T k="clients.col.spent" variant="compact" /></button></th> : null}
                <th scope="col" className="py-2.5 pr-3 text-right font-medium"><T k="clients.col.stamps" variant="compact" /></th>
                <th scope="col" className="w-[132px] py-2.5"><span className="sr-only">{tb("common.actions")}</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.slice(0, limit).map((r) => (
                <tr key={r.id} className="group border-b border-line transition-colors duration-100 hover:bg-surface">
                  <td className="py-1.5 pr-3">
                    <Link href={`/clienti/${r.id}`} className="block py-1.5 font-medium">
                      {r.lastName} {r.firstName}
                      {r.tags.length ? <span className="ml-2 text-[12px] font-normal text-it">{r.tags.slice(0, 2).join(" · ")}</span> : null}
                      {showSince ? <span className="num ml-2 text-[12px] font-normal text-it"><T k="clients.since" v={{ date: fmtDate(r.createdAt, mode) }} variant="compact" /></span> : null}
                    </Link>
                  </td>
                  <td className="num py-1.5 pr-3 text-ink-2">{formatPhone(r.phoneE164)}</td>
                  <td className="num py-1.5 pr-3 text-ink-2">{r.lastVisit ? fmtDate(r.lastVisit, mode) : "—"}</td>
                  <td className="num py-1.5 pr-3 text-right">{r.visitCount}</td>
                  {canSeeMoney ? <td className="num py-1.5 pr-3 text-right">{fmtMoney(r.totalCents, mode, { decimals: false })}</td> : null}
                  <td className="num py-1.5 pr-3 text-right"><span className={r.stamps >= 7 ? "text-brass-ink" : "text-ink-2"}>{r.stamps}/12</span></td>
                  <td className="py-1.5">
                    <div className="flex items-center justify-end">
                      <CallButton phone={r.phoneE164} />
                      <WaButton phone={r.phoneE164} variant="icon" />
                      <Link href={`/clienti/${r.id}`} className="inline-flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-sunk hover:text-ink" aria-label={tb("clients.open")}>
                        <ChevronRight size={18} strokeWidth={1.5} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Schede (iPhone) */}
          <ul className="mt-1 divide-y divide-line md:hidden">
            {filtered.slice(0, limit).map((r) => (
              <li key={r.id} className="flex items-center gap-2 py-2.5">
                <Link href={`/clienti/${r.id}`} className="min-w-0 flex-1">
                  <span className="block truncate text-[16px] font-medium">{r.firstName} {r.lastName}</span>
                  <span className="num block truncate text-[13px] text-ink-2">
                    {r.lastVisit ? <T k="home.recontact.daysAgo" v={{ n: daysBetween(new Date(r.lastVisit), new Date()) }} variant="compact" /> : <T k="clients.neverVisited" variant="compact" />}
                    {" · "}
                    <T k="clients.visitsN" v={{ n: r.visitCount }} variant="compact" />
                    {canSeeMoney ? <> · {fmtMoney(r.totalCents, mode, { decimals: false })}</> : null}
                    {r.stamps ? <span className={r.stamps >= 7 ? "text-brass-ink" : ""}> · {r.stamps}/12</span> : null}
                  </span>
                  {showSince ? <span className="num block text-[12.5px] text-it"><T k="clients.since" v={{ date: fmtDate(r.createdAt, mode) }} variant="compact" /></span> : null}
                </Link>
                <CallButton phone={r.phoneE164} />
                <WaButton phone={r.phoneE164} variant="icon" />
              </li>
            ))}
          </ul>

          {filtered.length > limit ? (
            <div className="mt-4">
              <Button variant="secondary" onClick={() => setLimit((l) => l + 300)}>
                <T k="common.showMore" v={{ n: filtered.length - limit }} />
              </Button>
            </div>
          ) : null}

        </>
      )}
    </div>
  );
}
