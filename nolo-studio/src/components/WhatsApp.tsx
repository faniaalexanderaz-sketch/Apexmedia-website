"use client";

import { linkWhatsApp } from "@/lib/sito";
import { traccia } from "@/lib/traccia";

export function IconaWhatsApp({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function BottoneWhatsApp({
  origine,
  testo = "Scrivimi su WhatsApp",
  messaggio = "Ciao Alex, ho visto Nolo Studio e vorrei un'informazione sul sito a rate.",
  tondo = false,
  principale = false,
  className = "",
}: {
  origine: string;
  testo?: string;
  messaggio?: string;
  tondo?: boolean;
  principale?: boolean;
  className?: string;
}) {
  const traccia_ = () => traccia("ClickWhatsApp", { origine });
  if (tondo) {
    return (
      <a
        href={linkWhatsApp(messaggio)}
        target="_blank"
        rel="noopener"
        onClick={traccia_}
        aria-label="Scrivimi su WhatsApp"
        className="grid h-[54px] w-[54px] flex-none place-items-center rounded-full border border-white/15 bg-white/[0.05] text-white"
      >
        <IconaWhatsApp />
      </a>
    );
  }
  return (
    <a href={linkWhatsApp(messaggio)} target="_blank" rel="noopener" onClick={traccia_} data-magnete data-cursore="WhatsApp" className={`btn ${principale ? "btn-rosso" : "btn-scuro"} ${className}`}>
      <span className={`icona-tonda ${principale ? "!border-white !text-white !shadow-none" : ""}`}>
        <IconaWhatsApp size={16} />
      </span>
      {testo}
    </a>
  );
}
