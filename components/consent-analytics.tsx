"use client";

import { Analytics } from "@vercel/analytics/next";
import { useSyncExternalStore } from "react";
import { hasConsent, onConsentChange } from "@/lib/consent";

/**
 * Vercel Analytics is injected only after Accept. Rendering null keeps the
 * vendor script out of the DOM (and the network) before consent.
 */
const subscribe = (notify: () => void) => onConsentChange(notify);

export function ConsentAnalytics() {
  const allowed = useSyncExternalStore(subscribe, hasConsent, () => false);

  return allowed ? <Analytics /> : null;
}
