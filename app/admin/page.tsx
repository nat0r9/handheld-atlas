import Link from "next/link";
import { requireRole } from "../../lib/auth/require-role";

export default async function Workshop() {
  const { role } = await requireRole(["moderator", "atlas_editor", "admin"], "/");
  const sections = [
    ...(role === "admin" ? [
      ["Guides", "Write a walkthrough or revise an existing guide.", "/admin/guides"],
      ["News", "Publish updates and manage the archive.", "/admin/news"],
      ["Devices", "Maintain handheld specifications and images.", "/admin/handhelds"],
    ] : []),
    ["Guide submissions", "Review contributions from readers.", "/admin/guide-submissions"],
  ];

  return (
    <main className="atlas-shell py-12">
      <h1 className="mb-8 text-4xl font-bold">Editorial desk</h1>
      <nav className="grid gap-4 md:grid-cols-2" aria-label="Editorial tools">
        {sections.map(([title, detail, href]) => (
          <Link key={href} href={href} prefetch={false}
            className="rounded-2xl border border-white/10 bg-white/5 p-7 transition hover:border-purple-400 focus-visible:outline-purple-300">
            <h2 className="text-xl font-semibold">{title} →</h2>
            <p className="mt-2 text-sm text-slate-300">{detail}</p>
          </Link>
        ))}
      </nav>
    </main>
  );
}
