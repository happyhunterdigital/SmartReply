import type { Metadata } from "next";

export const SITE_NAME = "SmartReply";
export const OG_IMAGE_PATH = "/og-image.png";
export const OG_IMAGE_ALT =
  "SmartReply - open source Instagram comment-to-DM automation";

export const OG_IMAGE = {
  url: OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
};

interface PageMetadataInput {
  title: string;
  description: string;
  /** Root-relative path such as "/" or "/privacy". */
  path: string;
  keywords?: string[];
}

/**
 * Builds consistent per-page metadata: canonical URL, Open Graph and Twitter
 * card tags. Paths are resolved against metadataBase in app/layout.tsx.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
}: PageMetadataInput): Metadata {
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: path,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
