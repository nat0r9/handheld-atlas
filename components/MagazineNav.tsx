import { useEffect, useRef } from "react";
import Link from "next/link";

export const sections = [
  ["Guides", "/guides"],
  ["News", "/news"],
  ["Devices", "/handhelds"],
  ["Search", "/search"],
] as const;

export default function MagazineNav({ pathname }: { pathname: string }) {
  const search = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented ||
          (e.target instanceof Element && e.target.closest("input,textarea,select,[contenteditable]"))) return;
      e.preventDefault();
      if (pathname === "/search") document.querySelector<HTMLInputElement>('.mag-find input')?.focus();
      else search.current?.click();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, [pathname]);
  return (
    <header className="mag-header">
      <Link href="/" prefetch={false} aria-label="Handheld Atlas home" className="mag-brand">
        <span className="mag-symbol" aria-hidden="true" />
        <span>Handheld Atlas</span>
      </Link>
      <nav aria-label="Magazine">
        <Link href="/" prefetch={false} aria-current={pathname === "/" ? "page" : undefined}>Home</Link>
        {sections.slice(0,3).map(([label, href]) => (
          <Link key={href} href={href} prefetch={false}
            aria-current={pathname === href ? "page" : pathname.startsWith(href + "/") ? "location" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      <Link ref={search} href="/search" aria-label="Search" aria-keyshortcuts="/" prefetch={false} className="atlas-search-link" aria-current={pathname === "/search" ? "page" : undefined}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <span>Search</span><kbd>/</kbd>
      </Link>
    </header>
  );
}
