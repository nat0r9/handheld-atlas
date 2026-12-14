import Link from "next/link";
import { logoutUser } from "../auth/actions";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Staff workspace",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function PrivateLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <>
    <div className="atlas-shell flex flex-wrap items-center justify-between gap-4 py-4">
      <Link href="/admin" prefetch={false}>Atlas Workshop</Link>
      <form action={logoutUser}><button type="submit">Sign out</button></form>
    </div>
    {children}
  </>;
}
