import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const url = getSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/login", "/invite/", "/api/", "/dashboard"],
    },
    sitemap: `${url}/sitemap.xml`,
  };
}
