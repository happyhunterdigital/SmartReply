import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const routes = [
    "",
    "/privacy",
    "/terms",
    "/data-deletion",
    "/meta-review",
    "/instagram-comment-to-dm-templates",
    "/instagram-dm-automation-agencies",
    "/manychat-alternative",
    "/comment-link-automation",
  ];
  return routes.map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.6,
  }));
}
