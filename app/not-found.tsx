import Link from "next/link";
export default function NotFound() {
  return <main className="atlas-shell py-24">
    <p className="atlas-section-label">404</p>
    <h1 className="my-5 text-4xl font-semibold">Page not found</h1>
    <p className="mb-8">Try searching for a device, guide or news story.</p>
    <Link href="/search" className="atlas-button-primary">Search the Atlas</Link>
  </main>;
}
