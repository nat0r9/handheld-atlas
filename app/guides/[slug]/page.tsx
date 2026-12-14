import { cache } from "react";
import { assertRead } from "../../../lib/catalog/read";
import { createClient as createPublicClient } from "../../../lib/supabase/public";
import type { Metadata } from "next";
import StoryHeader from "../../../components/StoryHeader";
import Link from "next/link";
import GuideVoteButton from "../../../components/GuideVoteButton";
import JsonLd from "../../../components/JsonLd";
import { notFound } from "next/navigation";
import { createClient } from "../../../lib/supabase/server";
import { absoluteUrl, siteConfig } from "../../../lib/site";

interface GuidePageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface DatabaseGuide {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  reading_time: number | null;
  difficulty: string | null;
  cover_image_url: string | null;
  related_game_slug: string | null;
  related_handheld_slug: string | null;
  published_at: string | null;
  updated_at: string | null;
}

interface RelatedContent {
  name: string;
  slug: string;
}

const getGuide = cache(async (slug: string) => {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("guides")
    .select(`
      id,
      title,
      slug,
      category,
      excerpt,
      content,
      reading_time,
      difficulty,
      cover_image_url,
      related_game_slug,
      related_handheld_slug,
      published_at,
      updated_at
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  assertRead(error, "guide");
  return data as DatabaseGuide | null;
});

async function getRelatedContent(
  guide: DatabaseGuide,
) {
  const supabase = createPublicClient();

  const [
    relatedGameResult,
    relatedHandheldResult,
  ] = await Promise.all([
    guide.related_game_slug
      ? supabase
          .from("games")
          .select("name, slug")
          .eq(
            "slug",
            guide.related_game_slug,
          )
          .eq("status", "published")
          .maybeSingle()
      : Promise.resolve({
          data: null,
          error: null,
        }),

    guide.related_handheld_slug
      ? supabase
          .from("handhelds")
          .select("name, slug")
          .eq(
            "slug",
            guide.related_handheld_slug,
          )
          .eq("status", "published")
          .maybeSingle()
      : Promise.resolve({
          data: null,
          error: null,
        }),
  ]);

  return {
    relatedGame:
      relatedGameResult.data as RelatedContent | null,

    relatedHandheld:
      relatedHandheldResult.data as RelatedContent | null,
  };
}

export async function generateMetadata({
  params,
}: GuidePageProps): Promise<Metadata> {
  const { slug } = await params;
  const guide = await getGuide(slug);

  if (!guide) {
    return {
      title: "Guide Not Found",
      description:
        "The requested guide does not exist in the HandheldAtlas knowledge base.",
    };
  }

  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },

    openGraph: {
      url: `/guides/${guide.slug}`,
      title: `${guide.title} | HandheldAtlas`,
      description: guide.excerpt,
      type: "article",
      publishedTime:
        guide.published_at ?? undefined,
      modifiedTime:
        guide.updated_at ?? undefined,
      images: guide.cover_image_url
        ? [
            {
              url: guide.cover_image_url,
              alt: guide.title,
            },
          ]
        : [],
    },

    twitter: {
      card: "summary_large_image",
      title: `${guide.title} | HandheldAtlas`,
      description: guide.excerpt,
      images: guide.cover_image_url
        ? [guide.cover_image_url]
        : [],
    },
  };
}

function formatDate(value: string | null) {
  if (!value) {
    return "Unknown date";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function renderGuideContent(content: string) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  const headings: {id:string; title:string}[] = [];
  const body = blocks.map((block, index) => {
    const lines = block
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    const firstLine = lines[0] ?? "";

    const isHeading =
      lines.length === 1 &&
      firstLine.length <= 90 &&
      !/[.!?]$/.test(firstLine);

    if (isHeading) {
      const id = "part-" + index;
      headings.push({id,title:firstLine});
      return (
        <h2 id={id} key={id}><span>{String(headings.length).padStart(2,"0")}</span> {firstLine}</h2>
      );
    }

    const isBulletList = lines.every((line) =>
      /^[-*•]\s+/.test(line),
    );

    if (isBulletList) {
      return (
        <ul
          key={`list-${index}`}
          className="my-6 space-y-3 text-sm leading-7 text-slate-300 sm:my-7 sm:text-base sm:leading-8"
        >
          {lines.map((line, lineIndex) => (
            <li
              key={`${line}-${lineIndex}`}
              className="flex gap-3"
            >
              <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />

              <span>
                {line.replace(
                  /^[-*•]\s+/,
                  "",
                )}
              </span>
            </li>
          ))}
        </ul>
      );
    }

    const isNumberedList = lines.every((line) =>
      /^\d+[.)]\s+/.test(line),
    );

    if (isNumberedList) {
      return (
        <ol
          key={`numbered-list-${index}`}
          className="my-7 space-y-4"
        >
          {lines.map((line, lineIndex) => (
            <li
              key={`${line}-${lineIndex}`}
              className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3 text-sm leading-7 text-slate-300 sm:grid-cols-[2.5rem_minmax(0,1fr)] sm:text-base sm:leading-8"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/25 bg-red-500/[0.07] text-sm font-black text-red-400">
                {lineIndex + 1}
              </span>

              <span>
                {line.replace(
                  /^\d+[.)]\s+/,
                  "",
                )}
              </span>
            </li>
          ))}
        </ol>
      );
    }

    return (
      <p
        key={`paragraph-${index}`}
        className="my-6 whitespace-pre-line break-words text-sm leading-7 text-slate-300 sm:my-7 sm:text-base sm:leading-8"
      >
        {block}
      </p>
    );
  });
  return <>
    {headings.length > 1 && <nav aria-label="Contents" className="reading-toc">
      <strong>In this guide</strong>
      {headings.map(({id,title},i) => <a key={id} href={"#"+id}>
        <span>{String(i+1).padStart(2,"0")}</span>{title}<span aria-hidden="true">→</span>
      </a>)}
    </nav>}
    {body}
  </>;
}

export default async function GuidePage({
  params,
}: GuidePageProps) {
  const { slug } = await params;
  const guide = await getGuide(slug);

  if (!guide) {
    notFound();
  }

  const supabase =
    await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const votesResult = await supabase.from("guide_votes").select("user_id").eq("guide_id", guide.id);
  // Voting is optional: a failed read must not hide the published article.
  if (votesResult.error) console.warn("Guide voting temporarily unavailable:", votesResult.error.message);
  const votes = votesResult.data ?? [];
  const upvoteCount = votes.length;

  const hasUpvoted =
    user !== null &&
    votes.some(
      (vote) =>
        vote.user_id === user.id,
    );

  const {
    relatedGame,
    relatedHandheld,
  } = await getRelatedContent(guide);

  const guideUrl = absoluteUrl(`/guides/${guide.slug}`);
  const guideJsonLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    "@id": `${guideUrl}#article`,
    headline: guide.title,
    description: guide.excerpt,
    url: guideUrl,
    mainEntityOfPage: guideUrl,
    image: guide.cover_image_url
      ? absoluteUrl(guide.cover_image_url)
      : undefined,
    datePublished: guide.published_at ?? undefined,
    dateModified: guide.updated_at ?? guide.published_at ?? undefined,
    articleSection: guide.category,
    proficiencyLevel: guide.difficulty ?? undefined,
    timeRequired:
      guide.reading_time !== null ? `PT${guide.reading_time}M` : undefined,
    author: {
      "@id": `${siteConfig.url}/#organization`,
    },
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
    about: [
      relatedGame
        ? {
            "@type": "VideoGame",
            name: relatedGame.name,
            url: absoluteUrl(`/games/${relatedGame.slug}`),
          }
        : null,
      relatedHandheld
        ? {
            "@type": "Thing",
            name: relatedHandheld.name,
            url: absoluteUrl(`/handhelds/${relatedHandheld.slug}`),
          }
        : null,
    ].filter(Boolean),
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Guides",
        item: absoluteUrl("/guides"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: guide.title,
        item: guideUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd data={[guideJsonLd, breadcrumbJsonLd]} />
      <main className="atlas-page min-w-0 overflow-x-hidden pb-14 text-white">
      <StoryHeader item={guide} section="guides" />

      <div className="atlas-shell grid min-w-0 gap-5 pt-5 sm:pt-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="min-w-0">
          <div className="mb-5">
            {votesResult.error ? (
              <p className="text-sm text-slate-400" role="status">
                Voting is temporarily unavailable. Reload to try again.
              </p>
            ) : (
            <GuideVoteButton
              guideId={guide.id}
              initialCount={
                upvoteCount
              }
              initialHasUpvoted={
                hasUpvoted
              }
            />
            )}
          </div>
          <section className="reading-body">
            {renderGuideContent(
                guide.content,
              )}
          </section>

          <section className="atlas-panel mt-5 min-w-0 p-4 sm:p-5">
            <p className="atlas-section-label">
              Continue exploring
            </p>

            <h2 className="mt-1 text-xl font-black">
              More routes through the Atlas
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Link
                href="/guides"
                className="atlas-button-secondary w-full sm:w-auto"
              >
                Browse guides
              </Link>

              <Link
                href="/news"
                className="atlas-button-secondary w-full sm:w-auto"
              >
                Browse news
              </Link>

              <Link
                href="/handhelds"
                className="atlas-button-primary w-full sm:w-auto"
              >
                Browse handhelds
              </Link>
            </div>
          </section>
        </article>

        <aside className="min-w-0 space-y-5 lg:sticky lg:top-24 lg:self-start">
          <section className="atlas-panel min-w-0 p-4 sm:p-5">
            <p className="atlas-section-label">
              Guide details
            </p>

            <h2 className="mt-1 text-xl font-black">
              Quick reference
            </h2>

            <dl className="mt-5">
              <GuideInfoRow
                label="Category"
                value={guide.category}
              />

              <GuideInfoRow
                label="Difficulty"
                value={
                  guide.difficulty ??
                  "Not set"
                }
              />

              <GuideInfoRow
                label="Reading time"
                value={
                  guide.reading_time !== null
                    ? `${guide.reading_time} min`
                    : "Not set"
                }
              />

              <GuideInfoRow
                label="Published"
                value={formatDate(
                  guide.published_at,
                )}
                isLast
              />
            </dl>
          </section>

          {(relatedGame ||
            relatedHandheld) && (
            <section className="atlas-panel min-w-0 p-4 sm:p-5">
              <p className="atlas-section-label">
                Related content
              </p>

              <h2 className="mt-1 text-xl font-black">
                Connected profiles
              </h2>

              <div className="mt-5 space-y-3">
                {relatedGame && (
                  <Link
                    href={`/search?q=${encodeURIComponent(relatedGame.name)}`}
                    className="group block rounded-xl border border-green-500/25 bg-green-500/[0.06] p-4 transition hover:border-green-500/50"
                  >
                    <p className="text-[0.54rem] font-black uppercase tracking-[0.14em] text-green-400">
                      Related game
                    </p>

                    <p className="mt-2 font-black text-white transition group-hover:text-green-300">
                      {relatedGame.name}
                    </p>

                    <p className="mt-3 text-xs font-black text-green-400">
                      Open game profile →
                    </p>
                  </Link>
                )}

                {relatedHandheld && (
                  <Link
                    href={`/handhelds/${relatedHandheld.slug}`}
                    className="group block rounded-xl border border-cyan-500/25 bg-cyan-500/[0.06] p-4 transition hover:border-cyan-500/50"
                  >
                    <p className="text-[0.54rem] font-black uppercase tracking-[0.14em] text-cyan-400">
                      Related handheld
                    </p>

                    <p className="mt-2 font-black text-white transition group-hover:text-cyan-300">
                      {relatedHandheld.name}
                    </p>

                    <p className="mt-3 text-xs font-black text-cyan-400">
                      Open handheld profile →
                    </p>
                  </Link>
                )}
              </div>
            </section>
          )}

          <section className="atlas-panel min-w-0 p-4 sm:p-5">
            <p className="atlas-section-label">
              Need more?
            </p>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              Find another guide, a device or the latest news.
            </p>

            <Link
              href="/search"
              className="atlas-button-primary mt-5 w-full"
            >
              Search the Atlas
            </Link>
          </section>
        </aside>
      </div>
      </main>
    </>
  );
}

interface GuideInfoRowProps {
  label: string;
  value: string;
  isLast?: boolean;
}

function GuideInfoRow({
  label,
  value,
  isLast = false,
}: GuideInfoRowProps) {
  return (
    <div
      className={`flex items-start justify-between gap-4 py-4 ${
        isLast
          ? ""
          : "border-b border-white/[0.06]"
      }`}
    >
      <dt className="text-sm text-slate-600">
        {label}
      </dt>

      <dd className="max-w-[60%] text-right text-sm font-black text-slate-300">
        {value}
      </dd>
    </div>
  );
}
