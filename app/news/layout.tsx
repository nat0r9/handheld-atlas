import "../editorial.css";
import type { ReactNode } from "react";
import { createPageMetadata } from "../../lib/site";

export const metadata = createPageMetadata({
  title: "Handheld Gaming News",
  description: "Handheld hardware announcements, software updates and game patches.",
  pathname: "/news",
});

export default function NewsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <div className="atlas-editorial">{children}</div>;
}
