"use client";

import { useEffect, useId, useRef } from "react";
import { HONEYPOT_FIELD, TIMING_FIELD } from "@/lib/spam-guard";

/**
 * Hidden honeypot + timing fields for a form. Render inside <form>.
 * Visually offscreen and hidden from assistive technology / tab order.
 */
export function FormSpamGuard() {
  const id = useId();
  const startedAtRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (startedAtRef.current) {
      startedAtRef.current.value = String(Date.now());
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
    >
      <label htmlFor={`${id}-website`}>Company website</label>
      <input
        id={`${id}-website`}
        name={HONEYPOT_FIELD}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
      <input ref={startedAtRef} name={TIMING_FIELD} type="hidden" defaultValue="" />
    </div>
  );
}
