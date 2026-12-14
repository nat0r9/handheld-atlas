import Link from "next/link";
import { sections } from "./MagazineNav";

const resources = [
  ["Methodology", "/methodology"],
  ["Settings guide", "/settings-impact"],
  ["Games", "/games"],
  ["Presets", "/presets"],
  ["Benchmarks", "/benchmarks"],
  ["Compare", "/compare"],
] as const;

const socialLinks = [
  {
    platform: "discord",
    title: "Discord",
    href: "https://discord.gg/RdafdpbTXd",
  },
  {
    platform: "instagram",
    title: "Instagram",
    href:
      "https://www.instagram.com/handheld_atlas",
  },
  {
    platform: "x",
    title: "X / Twitter",
    href:
      "https://x.com/handheldatlas",
  },
];

const supportUrl =
  "https://buymeacoffee.com/handheldatlas";



export default function Footer() {
  return (
    <footer className="mag-footer">
      <div className="mag-columns">
        <Link href="/" aria-label="Handheld Atlas home" className="mag-lockup" prefetch={false} />
        <nav aria-label="Explore">
          <h2>Explore</h2>
          {sections.map(([label, url]) => <Link key={url} prefetch={false} href={url}>{label}</Link>)}
        </nav>
        <nav aria-label="Reference">
          <h2>Reference</h2>
          {resources.map(([label, url]) => <Link key={url} prefetch={false} href={url}>{label}</Link>)}
        </nav>
        <nav aria-label="Community">
          <h2>Community</h2>
          {socialLinks.map(({title, href}) => <a key={href} href={href}>{title}</a>)}
          <a href={supportUrl}>Support Atlas ↗</a>
        </nav>
      </div>
      <div className="mag-baseline">© {new Date().getFullYear()} Handheld Atlas <a href="#main-content">Back to top ↑</a></div>
    </footer>
  );
}
