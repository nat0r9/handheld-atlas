import Link from "next/link";

export const sections = [
  ["Guides", "/guides"],
  ["News", "/news"],
  ["Devices", "/handhelds"],
  ["Search", "/search"],
] as const;

export default function MagazineNav({ pathname }: { pathname: string }) {
  return (
    <header className="mag-header">
      <Link href="/" prefetch={false} aria-label="Handheld Atlas home" className="mag-brand">
        <span className="mag-symbol" aria-hidden="true" />
        <span>Handheld Atlas</span>
      </Link>
      <nav aria-label="Magazine">
        {sections.map(([label, href]) => (
          <Link key={href} href={href} prefetch={false}
            aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
