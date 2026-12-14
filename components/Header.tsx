"use client";

import { usePathname } from "next/navigation";
import MagazineNav from "./MagazineNav";

export default function Header() {
  return <MagazineNav pathname={usePathname()} />;
}
