/**
 * Low-risk spam guards for forms that do not use a CAPTCHA provider.
 *
 * - Honeypot: a hidden input that people never see or fill. Bots that
 *   auto-fill every field trip it.
 * - Timing: a hidden timestamp set on mount. Submissions arriving faster than
 *   a human can plausibly react (or older than a day) are treated as spam.
 *   Missing timestamps (for example JS disabled) are allowed through so the
 *   form stays accessible.
 */
export const HONEYPOT_FIELD = "companyWebsite";
export const TIMING_FIELD = "formStartedAt";
export const MIN_FORM_FILL_MS = 1500;
export const MAX_FORM_AGE_MS = 24 * 60 * 60 * 1000;

export interface SpamGuardInput {
  honeypot?: unknown;
  startedAt?: unknown;
}

export function isLikelySpam(
  { honeypot, startedAt }: SpamGuardInput,
  now: number = Date.now()
): boolean {
  if (typeof honeypot === "string" && honeypot.trim().length > 0) {
    return true;
  }

  const started =
    typeof startedAt === "number"
      ? startedAt
      : typeof startedAt === "string" && startedAt.trim().length > 0
        ? Number(startedAt)
        : NaN;

  if (!Number.isFinite(started) || started <= 0) {
    return false;
  }

  const elapsed = now - started;
  return elapsed < MIN_FORM_FILL_MS || elapsed > MAX_FORM_AGE_MS;
}
