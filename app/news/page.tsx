import { assertRead } from "../../lib/catalog/read";
export const revalidate = 600;
import NewsCatalog, {
  type PublicNewsItem,
} from "../../components/NewsCatalog";
import { createClient } from "../../lib/supabase/public";

interface DatabaseNewsItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  cover_image_url: string | null;
  author_name: string | null;
  reading_time: number | null;
  is_featured: boolean;
  related_handheld_slug: string | null;
  published_at: string | null;
}

export default async function NewsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("news")
    .select(`
      id,
      title,
      slug,
      category,
      excerpt,
      cover_image_url,
      author_name,
      reading_time,
      is_featured,
      related_handheld_slug,
      published_at
    `)
    .eq("status", "published")
    .order("published_at", {
      ascending: false,
      nullsFirst: false,
    });

  assertRead(error, "news");
  const databaseNews =
    (data ?? []) as DatabaseNewsItem[];

  const relatedHandheldSlugs = Array.from(
    new Set(
      databaseNews
        .map(
          (item) =>
            item.related_handheld_slug,
        )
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

  const newsItems: PublicNewsItem[] =
    databaseNews.map((item) => ({
      id: item.id,
      title: item.title,
      slug: item.slug,
      category: item.category,
      excerpt: item.excerpt,
      coverImageUrl:
        item.cover_image_url,
      authorName:
        item.author_name ??
        "HandheldAtlas Team",
      readingTime: item.reading_time,
      isFeatured: item.is_featured,
      publishedAt: item.published_at,
      relatedHandheld:
        item.related_handheld_slug
          ? {
              slug:
                item.related_handheld_slug,
              name:
                handheldNames.get(
                  item.related_handheld_slug,
                ) ??
                item.related_handheld_slug,
            }
          : null,
    }));

  return (
    <NewsCatalog
      newsItems={newsItems}
      databaseError={null}
    />
  );
}