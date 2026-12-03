import type { MetadataRoute } from "next";
import { campuses } from "@/lib/campuses";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", priority: 1, changeFrequency: "daily" as const },
    { path: "/about/", priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/privacy/", priority: 0.3, changeFrequency: "yearly" as const },
    { path: "/contact/", priority: 0.5, changeFrequency: "monthly" as const },
    ...Object.keys(campuses).map((campus) => ({
      path: `/${campus}/`,
      priority: 0.9,
      changeFrequency: "daily" as const,
    })),
  ];

  return pages.map(({ path, ...page }) => ({
    url: `${SITE_URL}${path}`,
    ...page,
  }));
}
