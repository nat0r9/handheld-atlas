import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "../../../components/JsonLd";
import { absoluteUrl, siteConfig } from "../../../lib/site";
import { createClient } from "../../../lib/supabase/public";

export const revalidate = 600;

interface HandheldPageProps {
  params: Promise<{
    slug: string;
  }>;
}

interface DatabaseHandheld {
  id: string;
  name: string;
  slug: string;
  manufacturer: string;
  device_status: string;
  operating_system: string | null;
  processor: string | null;
  memory: string | null;
  storage: string | null;
  display_size: string | null;
  resolution: string | null;
  refresh_rate: string | null;
  battery: string | null;
  weight: string | null;
  image_url: string | null;
  tagline: string | null;
}

const getHandheld = cache(async function getHandheld(slug: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("handhelds")
    .select(
      "id, name, slug, manufacturer, device_status, operating_system, processor, memory, storage, display_size, resolution, refresh_rate, battery, weight, image_url, tagline",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();

  if (error) {
    console.error("Could not load handheld:", error.message);

    throw new Error("Could not load the handheld. Please try again.");
  }

  return data as DatabaseHandheld | null;
});

export async function generateMetadata({
  params,
}: HandheldPageProps): Promise<Metadata> {
  const { slug } = await params;
  const handheld = await getHandheld(slug);

  if (!handheld) {
    return {
      title: "Handheld Not Found",
      description:
        "The requested handheld does not exist in the HandheldAtlas database.",
    };
  }

  const description =
    handheld.tagline ??
    `${handheld.name} specifications, guides and news.`;

  return {
    title: `${handheld.name} Specifications and Guides`,
    description,
    alternates: {
      canonical: `/handhelds/${handheld.slug}`,
    },

    openGraph: {
      url: `/handhelds/${handheld.slug}`,
      title: `${handheld.name} | HandheldAtlas`,
      description,
      images: handheld.image_url
        ? [
            {
              url: handheld.image_url,
              alt: handheld.name,
            },
          ]
        : [],
    },

    twitter: {
      card: "summary_large_image",
      title: `${handheld.name} | HandheldAtlas`,
      description,
      images: handheld.image_url ? [handheld.image_url] : [],
    },
  };
}

export default async function HandheldPage({ params }: HandheldPageProps) {
  const { slug } = await params;
  const handheld = await getHandheld(slug);

  if (!handheld) {
    notFound();
  }

  const db = createClient();
  const reading = await Promise.all((["guides", "news"] as const).map(async table => {
    const { data, error } = await db.from(table).select("slug,title")
      .eq("status", "published").eq("related_handheld_slug", handheld.slug)
      .order("published_at", { ascending: false }).limit(5);
    if (error) throw new Error("Could not load related articles.");
    return { table, items: data ?? [] };
  }));
  const specs = [
    ["Operating system", handheld.operating_system], ["Processor", handheld.processor],
    ["Memory", handheld.memory], ["Storage", handheld.storage], ["Display", handheld.display_size],
    ["Resolution", handheld.resolution], ["Refresh rate", handheld.refresh_rate],
    ["Battery", handheld.battery], ["Weight", handheld.weight],
  ];
  const handheldUrl = absoluteUrl(`/handhelds/${handheld.slug}`);
  const handheldDescription =
    handheld.tagline ??
    `${handheld.name} specifications, guides and news.`;
  const handheldImageUrl = handheld.image_url
    ? absoluteUrl(handheld.image_url)
    : undefined;
  const handheldJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": handheldUrl,
    name: `${handheld.name} Specifications and Guides`,
    url: handheldUrl,
    description: handheldDescription,
    image: handheldImageUrl,
    isPartOf: {
      "@id": `${siteConfig.url}/#website`,
    },
    about: {
      "@type": "Thing",
      "@id": `${handheldUrl}#device`,
      name: handheld.name,
      url: handheldUrl,
      image: handheldImageUrl,
      description: handheldDescription,
    },
    publisher: {
      "@id": `${siteConfig.url}/#organization`,
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Handhelds",
        item: absoluteUrl("/handhelds"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: handheld.name,
        item: handheldUrl,
      },
    ],
  };

  return (
    <>
      <JsonLd data={[handheldJsonLd, breadcrumbJsonLd]} />
      <main className="atlas-page min-w-0 overflow-x-hidden pb-14 text-white">
        <section className="mag-intro">
          <div className="atlas-shell mag-device">
            <div>
              <Link href="/handhelds">← All devices</Link>
              <h1>{handheld.name}</h1>
              <p className="mag-summary">{handheld.manufacturer} · {handheld.device_status}</p>
            </div>
            {handheld.image_url && <img src={handheld.image_url} alt={handheld.name} />}
          </div>
        </section>
        <div className="atlas-shell mag-results">
          <section><h2>Specifications</h2>
            <dl>{specs.map(([label, value]) => value && <div key={label}>
              <dt>{label}</dt><dd>{value}</dd>
            </div>)}</dl>
          </section>
          {reading.map(({table,items}) => <section key={table}>
            <h2>{table === "guides" ? "Guides" : "News"}</h2>
            {items.map(item => <Link key={item.slug} prefetch={false} href={"/" + table + "/" + item.slug}>{item.title} ↗</Link>)}
            <Link href={"/" + table} prefetch={false}>Browse all {table} →</Link>
          </section>)}
        </div>
      </main>
    </>
  );
}
