import type { ReactNode } from "react";
import { createPageMetadata } from "../../lib/site";

export const metadata = createPageMetadata({
  title: "Handheld Gaming Devices and Specifications",
  description: "Explore handheld specifications and find guides for your device.",
  pathname: "/handhelds",
});

export default function HandheldsLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
