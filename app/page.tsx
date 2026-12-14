import Image from "next/image";
import { artwork, picks, publicationDate } from "../lib/editorial";
import Link from "next/link";
import { createClient } from "../lib/supabase/public";
import { assertRead } from "../lib/catalog/read";
import "./magazine.css";

export const revalidate = 600;
export const metadata = { title: "HandheldAtlas — Handheld Guides and News", description: "In-depth handheld gaming guides and the latest device news." };

type Story = {
  title:string; slug:string; cover_image_url:string|null; published_at:string|null;
  section:"guides"|"news";
};

function Card({ story, lead=false }: { story: Story; lead?: boolean }) {
  const label = story.section === "guides" ? "Guide" : "News";
  const title = picks.find(([id]) => id === story.slug)?.[2] ?? story.title;
  const Title = lead ? "h1" : "h2";
  return <Link className="story" prefetch={false} href={"/"+story.section+"/"+story.slug}>
    <span className="story-art">
      <Image src={artwork(story.slug, story.cover_image_url) || "/magazine/display.webp"}
        alt="" fill sizes={lead ? "100vw" : "(max-width:760px) 90vw, 33vw"} loading={lead ? "eager" : "lazy"} fetchPriority={lead ? "high" : "auto"}/>
    </span>
    <div className="story-copy">
      <div className="story-meta"><b>{label}</b>
        {story.published_at && <time dateTime={story.published_at}>{publicationDate.format(new Date(story.published_at))}</time>}
      </div>
      <Title>{title}</Title>
      {lead && <span className="story-action">Read {label === "Guide" ? "guide" : "story"} →</span>}
    </div>
  </Link>;
}

export default async function HomePage() {
  const db = createClient();
  async function recent(section: Story["section"]): Promise<Story[]> {
    const { data, error } = await db.from(section)
      .select("title,slug,cover_image_url,published_at").eq("status","published")
      .order("published_at",{ascending:false,nullsFirst:false}).limit(16);
    assertRead(error,section);
    return (data ?? []).map(row => ({...row,section}));
  }
  const stories = (await Promise.all([recent("guides"),recent("news")])).flat()
    .sort((a,b) => (b.published_at ?? "").localeCompare(a.published_at ?? ""));
  const featured: Story[] = [];
  for (const [slug] of picks) {
    const story = stories.find(item => item.slug === slug);
    if (story) featured.push(story);
  }
  const remaining = stories.filter(item => !featured.includes(item));
  featured.push(...remaining.splice(0,3-featured.length));
  return <main className="atlas-mag">
    <section className="front" aria-label="Featured stories">
      {featured.map((story,i) => <Card key={story.section+story.slug} story={story} lead={!i}/>)}
    </section>
    {!featured.length && <h1>Handheld Atlas</h1>}
    {!!remaining.length && <section aria-label="Latest stories">
      <div className="story-heading"><h2>Latest stories</h2><i/>
        <Link prefetch={false} href="/guides">All guides →</Link>
        <Link prefetch={false} href="/news">All news →</Link>
      </div>
      <div className="latest">{remaining.slice(0,6).map(story =>
        <Card key={story.section+story.slug} story={story}/>)}</div>
    </section>}
  </main>;
}
