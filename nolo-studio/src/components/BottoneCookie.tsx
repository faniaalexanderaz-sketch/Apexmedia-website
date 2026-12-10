"use client";

export default function BottoneCookie() {
  return (
    <button
      type="button"
      className="w-fit text-left underline-offset-4 hover:underline"
      onClick={() => window.dispatchEvent(new Event("nolo-cookie"))}
    >
      Gestisci i cookie
    </button>
  );
}
