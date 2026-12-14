import { artwork, publicationDate as dateFormat } from "../../lib/editorial";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "../../lib/supabase/public";

type Props = { searchParams: Promise<{ q?: string | string[] }> };


async function search(query: string) {
  const db = createClient();
  const terms = Array.from(new Set(query.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])).slice(0, 8).sort();
  if (!terms.length) return [];

  async function find(table: "guides" | "news" | "handhelds", label: string) {
    const device = table === "handhelds";
    const columns = device ? ["name", "manufacturer", "processor", "tagline"] : ["title", "category", "excerpt", "related_handheld_slug"];
    let request = db.from(table)
      .select(device ? "slug,title:name,detail:manufacturer,image:image_url,published_at,created_at"
        : "slug,title,detail:category,image:cover_image_url,published_at,created_at")
      .eq("status", "published");
    for (const word of terms) {
      request = request.or(columns.map(column => column + ".ilike.%" + word + "%").join(","));
    }
    const { data, error } = await request.order(device ? "name" : "published_at", { ascending: device, nullsFirst: false }).limit(21);
    return { table, label, error, more: (data?.length ?? 0) > 20, items: (data ?? []).slice(0, 20) };
  }
  return Promise.all([find("guides", "Guides"), find("news", "News"), find("handhelds", "Devices")]);
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";
  const groups = query ? await search(query) : [];
  const visible = groups.filter(group => group.error || group.items.length);
  return (
    <main className="atlas-page min-h-screen pb-16">
      <section className="mag-intro mag-search">
        <div className="atlas-shell py-12">
          <h1>Search</h1>
          <p className="mag-summary">Find guides, news and devices by topic or model.</p>
          <form action="/search" role="search" className="mag-find">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
            </svg>
            <input key={query} aria-label="Search the Atlas" type="search" name="q" maxLength={100}
              defaultValue={query} placeholder="Try Steam Deck or battery life" required />
            <button type="submit">Search</button>
          </form>
        </div>
      </section>
      <div className="atlas-shell atlas-lookup">
        {!visible.length && <>
          {query && <p>No matches for “{query}”. Try a model name or a shorter phrase.</p>}
          <h2>Explore by topic</h2>
          <nav aria-label="Suggested searches">
            {["ROG Ally", "Steam Deck", "Legion Go", "MSI Claw", "Battery life"].map(topic =>
              <Link key={topic} prefetch={false} href={"/search?q=" + encodeURIComponent(topic)}>{topic}</Link>)}
          </nav>
        </>}
        {visible.length > 1 && <nav aria-label="Jump to results">
          {visible.map(({ table, label, items, more, error }) =>
            <a key={table} href={"#" + table}>{label} {!error && <span>{items.length}{more && "+"}</span>}</a>)}
        </nav>}
        <div className="lookup-grid">
          {visible.map(({table,label,items,error}) => (
            <section key={table} id={table}>
              <h2>{label}</h2>
              {error && <p>These results are temporarily unavailable.</p>}
              {items.map(item => {
                const cover = table === "handhelds" ? item.image : artwork(item.slug, item.image);
                const stamp = item.published_at || item.created_at;
                return <Link key={item.slug} className="lookup-card" prefetch={false} href={"/" + table + "/" + item.slug}>
                  {cover && <span className="lookup-art">
                    <Image src={cover} alt="" fill sizes="96px" />
                  </span>}
                  <span className="lookup-copy">
                    <small>
                      {item.detail && <span>{item.detail}</span>}
                      {stamp && <time dateTime={stamp}>{table === "handhelds" || !item.published_at ? "Added " : ""}{dateFormat.format(new Date(stamp))}</time>}
                    </small>
                    <strong>{item.title}</strong>
                  </span>
                </Link>;
              })}
              <Link className="lookup-all" href={"/" + table} prefetch={false}>Browse all {label.toLowerCase()} →</Link>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
