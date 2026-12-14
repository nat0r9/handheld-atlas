import Link from "next/link";
import { createClient } from "../../lib/supabase/public";

type Props = { searchParams: Promise<{ q?: string | string[] }> };

async function search(query: string) {
  const db = createClient();
  const terms = query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.slice(0, 8) ?? [];
  if (!terms.length) return [];

  async function find(table: "guides" | "news" | "handhelds", label: string) {
    const device = table === "handhelds";
    const columns = device ? ["name", "manufacturer", "processor", "tagline"] : ["title", "category", "excerpt", "related_handheld_slug", "related_game_slug"];
    let request = db.from(table)
      .select(device ? "slug,title:name,detail:manufacturer" : "slug,title,detail:category")
      .eq("status", "published");
    for (const word of terms) {
      request = request.or(columns.map(column => column + ".ilike.%" + word + "%").join(","));
    }
    const { data, error } = await request.order(device ? "name" : "published_at", { ascending: device }).limit(20);
    return { table, label, error, items: (data ?? []) as {slug:string; title:string; detail:string | null}[] };
  }
  return Promise.all([find("guides", "Guides"), find("news", "News"), find("handhelds", "Devices")]);
}

export default async function SearchPage({ searchParams }: Props) {
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 100) ?? "";
  const groups = query ? await search(query) : [];
  return (
    <main className="atlas-page min-h-screen pb-16">
      <section className="mag-intro mag-search">
        <div className="atlas-shell py-12">
          <h1>Search the Atlas</h1>
          <p className="mag-summary">Find guides, news and devices by topic or model.</p>
          <form action="/search" role="search" className="mag-find">
            <input key={query} aria-label="Search the Atlas" type="search" name="q" maxLength={100}
              defaultValue={query} placeholder="Try Steam Deck or battery life" required />
            <button type="submit">Search</button>
          </form>
        </div>
      </section>
      <div className="atlas-shell mag-results">
        {!query && <section><h2>Explore by topic</h2>
          {["ROG Ally", "Steam Deck", "Legion Go", "MSI Claw", "Battery life"].map(topic =>
            <Link key={topic} prefetch={false} href={"/search?q=" + encodeURIComponent(topic)}>{topic} ↗</Link>)}
        </section>}
        {query && groups.every(group => !group.error && !group.items.length) &&
          <p>No matches for “{query}”. Try a model name or a shorter phrase.</p>}
        {groups.map(({table,label,items,error}) => error || items.length ? (
          <section key={table}>
            <h2>{label}</h2>
            {error && <p>These results are temporarily unavailable.</p>}
            {items.map(item => <Link key={item.slug} prefetch={false} href={"/" + table + "/" + item.slug}>
              <small>{item.detail}</small>{item.title} ↗
            </Link>)}
            <Link href={"/" + table} prefetch={false}>Browse all {label.toLowerCase()} →</Link>
          </section>
        ) : null)}
      </div>
    </main>
  );
}
