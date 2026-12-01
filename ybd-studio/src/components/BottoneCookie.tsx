"use client";

export default function BottoneCookie() {
  return (
    <button
      type="button"
      className="link w-fit py-1 text-left"
      onClick={() => window.dispatchEvent(new Event("ybd-cookie"))}
    >
      Gestisci i cookie
    </button>
  );
}
