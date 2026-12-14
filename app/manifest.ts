import type { MetadataRoute } from "next";
import { siteConfig } from "../lib/site";
import { sections } from "../lib/sections";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Handheld Atlas",
    short_name: "Handheld Atlas",
    description: siteConfig.description,
    start_url: "/", scope: "/", display: "standalone",
    background_color: "#0b0d10", theme_color: "#0b0d10",
    categories: ["news","entertainment"], lang: "en",
    icons: [192,512].map(size => ({src:"/icon-"+size+".png",sizes:size+"x"+size,type:"image/png"})),
    shortcuts: sections.map(([name,url]) => ({name,url})),
  };
}
