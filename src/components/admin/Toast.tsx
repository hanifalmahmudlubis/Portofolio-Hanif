"use client";
import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

type Tone = "success" | "error";
const EVENT = "admin-toast";

/** Shows a popup from any admin form; it survives client navigation to the next page. */
export function notify(message: string, tone: Tone = "success") {
  window.dispatchEvent(
    new CustomEvent(EVENT, { detail: { message, tone, id: Date.now() } }),
  );
}

export default function Toast() {
  const [toast, setToast] = useState<{
    message: string;
    tone: Tone;
    id: number;
  } | null>(null);
  useEffect(() => {
    const onToast = (event: Event) => setToast((event as CustomEvent).detail);
    // The browser blocks a submit on an invalid field and only scrolls to it; say why.
    // `invalid` does not bubble, so listen in the capture phase. First field wins.
    let shownFor = 0;
    const onInvalid = (event: Event) => {
      const field = event.target as HTMLInputElement;
      if (Date.now() - shownFor < 500) return;
      shownFor = Date.now();
      const label =
        field.labels?.[0]?.textContent?.replace(/\s*\*$/, "").trim() ||
        field.name;
      notify(
        `Belum tersimpan: kolom "${label}" — ${field.validationMessage}`,
        "error",
      );
    };
    window.addEventListener(EVENT, onToast);
    document.addEventListener("invalid", onInvalid, true);
    return () => {
      window.removeEventListener(EVENT, onToast);
      document.removeEventListener("invalid", onInvalid, true);
    };
  }, []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(
      () => setToast(null),
      toast.tone === "error" ? 8000 : 4000,
    );
    return () => clearTimeout(timer);
  }, [toast]);
  if (!toast) return null;
  const Icon = toast.tone === "error" ? AlertCircle : CheckCircle2;
  return (
    <div
      key={toast.id}
      aria-live={toast.tone === "error" ? "assertive" : "polite"}
      data-tone={toast.tone}
      className={`fixed bottom-5 right-5 left-5 z-50 mx-auto flex max-w-md items-start gap-3 rounded-lg border p-4 text-sm shadow-lg sm:left-auto ${
        toast.tone === "error"
          ? "border-red-300 bg-red-50 text-red-900"
          : "border-green-300 bg-green-50 text-green-900"
      }`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <p className="flex-1">{toast.message}</p>
      <button
        type="button"
        onClick={() => setToast(null)}
        aria-label="Tutup notifikasi"
        className="shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
}
