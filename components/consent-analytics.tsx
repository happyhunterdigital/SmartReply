"use client";

import { Analytics } from "@vercel/analytics/next";
import { useEffect, useState } from "react";
import { hasConsent, onConsentChange } from "@/lib/consent";

/**
 * Vercel Analytics is injected only after Accept. Rendering null keeps the
 * vendor script out of the DOM (and the network) before consent.
 */
export function ConsentAnalytics() {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    setAllowed(hasConsent());
    return onConsentChange(() => setAllowed(hasConsent()));
  }, []);

  return allowed ? <Analytics /> : null;
}
