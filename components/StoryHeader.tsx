import Link from "next/link";
import Image from "next/image";
import { artwork, publicationDate } from "../lib/editorial";

type Article = {
  slug:string; title:string; category:string|null; reading_time:number|null;
  cover_image_url:string|null; excerpt:string|null; published_at:string|null; updated_at:string|null;
};

export default function StoryHeader({item,section}:{item:Article;section:"guides"|"news"}) {
  const cover = artwork(item.slug,item.cover_image_url);
  return <header className="atlas-shell reading-top">
    <div>
      <Link prefetch={false} href={"/"+section}>{section === "guides" ? "Guide" : "News"}</Link>
      {item.published_at && <time dateTime={item.published_at}> / {publicationDate.format(new Date(item.published_at))}</time>}
      <h1>{item.title}</h1>
      <div className="reading-meta">
        {item.reading_time != null && <span>{item.reading_time} min read</span>}
        <span>{item.category}</span>
        {item.updated_at && item.updated_at.slice(0,10) !== item.published_at?.slice(0,10) &&
          <time dateTime={item.updated_at}>Updated {publicationDate.format(new Date(item.updated_at))}</time>}
      </div>
    </div>
    {cover && <div className="reading-art"><Image src={cover} alt="" fill priority sizes="(max-width:800px) 100vw, 48vw"/></div>}
    {item.excerpt && <p>{item.excerpt}</p>}
  </header>;
}
