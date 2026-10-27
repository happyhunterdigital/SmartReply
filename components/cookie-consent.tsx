"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { CONSENT_OPEN_EVENT, getConsent, onConsentChange, setConsent } from "@/lib/consent";

/**
 * First-party cookie banner. It never loads a third-party asset. Optional
 * scripts stay off until the visitor chooses Accept.
 */
const subscribe = (notify: () => void) => onConsentChange(notify);

export function CookieConsent() {
  // Banner shows while no decision is stored, or when reopened via settings.
  const needsChoice = useSyncExternalStore(subscribe, () => getConsent() === null, () => false);
  const [reopened, setReopened] = useState(false);
  const visible = needsChoice || reopened;

  // setState inside the event callback (not the effect body) is allowed.
  useEffect(() => {
    const open = () => setReopened(true);
    document.addEventListener(CONSENT_OPEN_EVENT, open);
    return () => document.removeEventListener(CONSENT_OPEN_EVENT, open);
  }, []);

  const choose = (choice: "accepted" | "declined") => {
    setConsent(choice);
    setReopened(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie consent"
      className="fixed bottom-4 left-4 right-4 z-[100] rounded-xl border border-zinc-700 bg-zinc-950 p-5 text-zinc-200 shadow-2xl sm:left-auto sm:max-w-md"
    >
      <p className="text-sm font-semibold text-white">We value your privacy</p>
      <p className="mt-1 text-xs leading-relaxed text-zinc-400">
        Strictly necessary cookies keep the app working. Analytics stays off until you accept. Read our{" "}
        <a href="/privacy" className="font-semibold text-emerald-400 underline underline-offset-2">
          Privacy Policy
        </a>
        .
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="flex-1 rounded-lg bg-emerald-500 px-4 py-2.5 text-xs font-bold text-zinc-950 transition hover:bg-emerald-400"
        >
          Accept
        </button>
        <button
          type="button"
          onClick={() => choose("declined")}
          className="flex-1 rounded-lg border border-zinc-700 px-4 py-2.5 text-xs font-bold text-zinc-200 transition hover:bg-zinc-800"
        >
          Decline
        </button>
      </div>
    </div>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => document.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
    >
      Cookie settings
    </button>
  );
}
