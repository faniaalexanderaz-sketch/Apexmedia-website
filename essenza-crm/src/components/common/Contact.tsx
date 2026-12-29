"use client";
import { Check, MessageCircle, Phone } from "lucide-react";
import { useLang } from "@/components/i18n/LangProvider";
import { T } from "@/components/i18n/T";
import { fillTemplate, waLink, type TemplateVars } from "@/lib/whatsapp";
import type { TemplateLite } from "./templates";

/** Pulsante WhatsApp con messaggio già scritto (in italiano). Il testo in cinese dice cosa si sta mandando. */
export function WaButton({
  phone,
  template,
  vars,
  marketingConsent,
  variant = "full",
  onSent,
  sent,
}: {
  phone: string | null;
  template?: TemplateLite | null;
  vars?: TemplateVars;
  marketingConsent?: boolean;
  variant?: "full" | "icon" | "big";
  /** chiamato quando si apre WhatsApp (per segnare "già mandato") */
  onSent?: () => void;
  /** già mandato: il tasto diventa grigio con la spunta */
  sent?: boolean;
}) {
  const { tb, mode } = useLang();
  if (!phone) return null;
  // messaggi promozionali solo a chi ha dato il consenso marketing
  if (template?.isPromo && !marketingConsent) {
    return variant === "icon" ? null : (
      <span className="text-[12px] text-it" title={tb("whatsapp.noConsentHint")}>
        <T k="whatsapp.noConsent" variant="compact" />
      </span>
    );
  }
  const text = template ? fillTemplate(template.bodyIt, vars ?? {}) : undefined;
  const href = waLink(phone, text);
  if (!href) return null;
  const label = template ? (mode === "it" ? template.labelIt : mode === "zh" ? template.labelZh : `${template.labelZh} · ${template.labelIt}`) : tb("whatsapp.open");
  const preview = template ? `${text}${mode !== "it" && template.bodyZh ? `\n\n${fillTemplate(template.bodyZh, vars ?? {})}` : ""}` : undefined;
  if (variant === "icon") {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" onClick={onSent} aria-label={label} title={preview ?? label} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ok hover:bg-ok-soft">
        <MessageCircle size={19} strokeWidth={1.5} />
      </a>
    );
  }
  if (variant === "big") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onSent}
        title={preview}
        className={`inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full px-5 py-2 text-[15px] font-medium transition-colors ${sent ? "border border-line bg-sunk text-ink-2" : "on-ok bg-ok hover:opacity-90"}`}
      >
        {sent ? <Check size={18} strokeWidth={1.8} aria-hidden="true" /> : <MessageCircle size={18} strokeWidth={1.7} aria-hidden="true" />}
        <T k={sent ? "whatsapp.sentAgain" : "whatsapp.send"} variant="compact" />
      </a>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onSent}
      title={preview}
      className={`inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-colors ${sent ? "border-line bg-sunk text-ink-2" : "border-ok/30 bg-ok-soft text-ok hover:border-ok/60"}`}
    >
      {sent ? <Check size={16} strokeWidth={1.7} aria-hidden="true" /> : <MessageCircle size={16} strokeWidth={1.6} aria-hidden="true" />}
      {template ? (
        mode === "dual" ? (
          <span className="bi bi-stack">
            <span lang="zh-CN" className="bi-zh">{template.labelZh}</span>
            <span lang="it" className="bi-it">{template.labelIt}</span>
          </span>
        ) : (
          <span>{mode === "it" ? template.labelIt : template.labelZh}</span>
        )
      ) : (
        <T k="whatsapp.short" variant="compact" />
      )}
    </a>
  );
}

export function CallButton({ phone }: { phone: string | null }) {
  const { tb } = useLang();
  if (!phone) return null;
  return (
    <a href={`tel:${phone}`} aria-label={tb("common.call")} title={tb("common.call")} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-2 hover:bg-sunk hover:text-ink">
      <Phone size={18} strokeWidth={1.5} />
    </a>
  );
}

/** Anteprima del modello: italiano (quello che riceve il cliente) + cinese di sola lettura. */
export function TemplatePreview({ template, vars }: { template: TemplateLite; vars?: TemplateVars }) {
  const { mode } = useLang();
  return (
    <details className="group mt-1 text-[13px]">
      <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-1 text-ink-2 hover:text-ink [&::-webkit-details-marker]:hidden">
        <span className="transition-transform group-open:rotate-90" aria-hidden="true">›</span>
        <T k="whatsapp.preview" variant="inline" />
      </summary>
      <div className="mt-1 space-y-2 rounded-md border border-line bg-surface p-3">
        <p lang="it" className="leading-relaxed text-ink">{fillTemplate(template.bodyIt, vars ?? {})}</p>
        {mode !== "it" && template.bodyZh ? (
          <p lang="zh-CN" className="border-t border-line pt-2 leading-relaxed text-ink-2">
            <span className="mr-1 text-[11px] text-it">译文 · Traduzione</span>
            {fillTemplate(template.bodyZh, vars ?? {})}
          </p>
        ) : null}
      </div>
    </details>
  );
}
