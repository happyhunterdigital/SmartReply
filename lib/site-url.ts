/**
 * Canonical public origin for metadata, robots.txt and sitemap.xml.
 *
 * Defaults to the live Firebase App Hosting URL so the site is correct today.
 * Set NEXT_PUBLIC_SITE_URL (for example to https://smartreply.happyhunterdigital.com)
 * when a custom domain is attached; trailing slashes are stripped.
 */
export const DEFAULT_SITE_URL =
  "https://smartreply--happy-hunter-systems.us-central1.hosted.app";

export function getSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const value = configured && configured.length > 0 ? configured : DEFAULT_SITE_URL;
  return value.replace(/\/+$/, "");
}
