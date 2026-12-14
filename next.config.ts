import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // Retired public collections. Keep the original article and device URLs.
    const routes: [string, string][] = [
      ["/login", "/"],
      ["/signup", "/"],
      ["/account/:path*", "/"],
      ["/settings/:path*", "/guides"],
      ["/preset/:path*", "/guides"],
      ["/benchmark/:path*", "/guides"],
      ["/news/welcome-to-handheldatlas", "/"],
      ["/news/handheldatlas-looking-for-contributors-and-handheld-testers", "/news"],
      ["/admin/benchmarks/:path*", "/admin"],
      ["/admin/games/:path*", "/admin"],
      ["/admin/settings-impact/:path*", "/admin"],
      ["/admin/preset-feedback/:path*", "/admin"],
      ["/admin/preset-quality/:path*", "/admin"],
      ["/admin/launch-readiness/:path*", "/admin"],
      ["/admin/submissions/:path*", "/admin"],
      ["/admin/presets/:path*", "/admin"],
      ["/admin/tester/:path*", "/admin"],
      ["/compare/:path*", "/handhelds"],
      ["/devices/:path*", "/handhelds/:path*"],
      ["/games/:path*", "/search"],
      ["/presets/:path*", "/guides"],
      ["/benchmarks/:path*", "/guides"],
      ["/settings-impact/:path*", "/guides"],
      ["/methodology/:path*", "/guides"],
      ["/contributors/:path*", "/"],
      ["/my-guide-submissions/:path*", "/guides"],
      ["/my-submissions/:path*", "/"],
      ["/register", "/"],
      ["/profile/:path*", "/"],
      ["/supabase-test", "/"],
    ];
    return routes.map(([source, destination]) => ({source, destination, permanent:true}));
  },
  images: {
    // HandheldAtlas stores many game covers and device images as external URLs.
    // Keeping Next/Vercel optimization on for large catalogs burns the free
    // image-transformation quota quickly, so the site serves images directly.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      {
        protocol: "https",
        hostname: "shared.fastly.steamstatic.com",
        pathname: "/store_item_assets/steam/apps/**",
      },
    ],
  },
};

export default nextConfig;
