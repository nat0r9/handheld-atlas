import GuidesCatalog, {
  type PublicGuide,
} from "../../components/GuidesCatalog";
import { createClient } from "../../lib/supabase/public";

import { assertRead } from "../../lib/catalog/read";

export const revalidate = 600;

interface DatabaseGuide {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  reading_time: number | null;
  difficulty: string | null;
  cover_image_url: string | null;
  related_handheld_slug: string | null;
  published_at: string | null;
}

export default async function GuidesPage() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("guides")
    .select(`
      id,
      title,
      slug,
      category,
      excerpt,
      reading_time,
      difficulty,
      cover_image_url,
      related_handheld_slug,
      published_at
    `)
    .eq("status", "published")
    .order("published_at", {
      ascending: false,
      nullsFirst: false,
    });

  assertRead(error, "guides");
  const databaseGuides =
    (data ?? []) as DatabaseGuide[];

  const relatedHandheldSlugs = Array.from(
    new Set(
      databaseGuides
        .map((guide) => guide.related_handheld_slug)
        .filter(
          (slug): slug is string =>
            typeof slug === "string" &&
            slug.length > 0,
        ),
    ),
  );

  const handheldsResult = relatedHandheldSlugs.length
    ? await supabase.from("handhelds").select("name, slug")
        .eq("status", "published").in("slug", relatedHandheldSlugs)
    : { data: [], error: null };
  assertRead(handheldsResult.error, "related handhelds");

  const handheldNames = new Map(
    (handheldsResult.data ?? []).map(
      (handheld) => [
        handheld.slug,
        handheld.name,
      ],
    ),
  );

  const guides: PublicGuide[] =
    databaseGuides.map((guide) => ({
      id: guide.id,
      title: guide.title,
      slug: guide.slug,
      category: guide.category,
      excerpt: guide.excerpt,
      readingTime: guide.reading_time,
      difficulty: guide.difficulty,
      coverImageUrl: guide.cover_image_url,
      publishedAt: guide.published_at,
      relatedHandheld:
        guide.related_handheld_slug
          ? {
              slug:
                guide.related_handheld_slug,
              name:
                handheldNames.get(
                  guide.related_handheld_slug,
                ) ??
                guide.related_handheld_slug,
            }
          : null,
    }));

  return (
    <GuidesCatalog
      guides={guides}
      databaseError={null}
    />
  );
}