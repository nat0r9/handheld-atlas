import type { MetadataRoute } from "next";
import { createClient } from "../lib/supabase/public";
import { assertRead } from "../lib/catalog/read";
import { siteConfig } from "../lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = createClient();
  const sections = ["guides", "news", "handhelds"] as const;
  const pages = await Promise.all(sections.map(async section => {
    const { data, error } = await db.from(section)
      .select("slug, updated_at, published_at")
      .eq("status", "published").order("updated_at", { ascending:false });
    assertRead(error, section);
    const url = siteConfig.url + "/" + section;
    return [{url}, ...(data ?? []).map(row => {
      const lastModified = row.updated_at || row.published_at;
      return {
        url: url + "/" + encodeURIComponent(row.slug),
        ...(lastModified ? {lastModified} : {}),
      };
    })];
  }));
  return [{url:siteConfig.url}, ...pages.flat()];
}
