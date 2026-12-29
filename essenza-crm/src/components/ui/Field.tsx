"use client";
import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { T } from "@/components/i18n/T";

const control =
  "w-full rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-ink placeholder:text-it/80 transition-colors duration-150 hover:border-ink-2/60 focus:border-pine-ink focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-pine/15 disabled:opacity-60 aria-[invalid=true]:border-bad";

export function Field({ label, hint, error, children, htmlFor, className = "" }: { label?: string; hint?: string; error?: string | null; children: ReactNode; htmlFor?: string; className?: string }) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      {label ? (
        <label htmlFor={htmlFor} className="text-[13px] font-medium text-ink-2">
          <T k={label} variant="inline" />
        </label>
      ) : null}
      {children}
      {hint && !error ? <p className="text-[12px] text-it"><T k={hint} variant="inline" /></p> : null}
      {error ? (
        <p className="text-[12px] text-bad" role="alert">
          <T k={error} variant="inline" />
        </p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; error?: string | null; wrapClass?: string };
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, hint, error, wrapClass, className = "", id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={wrapClass}>
      <input ref={ref} id={fid} aria-invalid={error ? true : undefined} className={`${control} ${className}`} {...rest} />
    </Field>
  );
});

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string; error?: string | null; wrapClass?: string };
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, hint, error, wrapClass, className = "", id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={wrapClass}>
      <textarea ref={ref} id={fid} aria-invalid={error ? true : undefined} className={`${control} min-h-20 resize-y leading-relaxed ${className}`} {...rest} />
    </Field>
  );
});

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label?: string; hint?: string; error?: string | null; wrapClass?: string };
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select({ label, hint, error, wrapClass, className = "", id, children, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fid} className={wrapClass}>
      <div className="relative">
        <select ref={ref} id={fid} aria-invalid={error ? true : undefined} className={`${control} appearance-none pr-9 ${className}`} {...rest}>
          {children}
        </select>
        <svg aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-2" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M4 6l4 4 4-4" />
        </svg>
      </div>
    </Field>
  );
});

export const controlClass = control;

/** Interruttore sì/no accessibile */
export function Switch({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; id?: string }) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <label htmlFor={fid} className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span className="min-w-0 text-[15px]">{label}</span>
      <span className="relative inline-flex shrink-0">
        <input id={fid} type="checkbox" role="switch" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-7 w-12 rounded-full border border-line-strong bg-sunk transition-colors duration-150 peer-checked:border-pine peer-checked:bg-pine peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pine-ink" />
        <span className="absolute left-0.5 top-0.5 size-6 rounded-full bg-surface shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-transform duration-150 ease-[var(--ease-soft)] peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
