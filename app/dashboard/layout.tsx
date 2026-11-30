import type { Metadata } from "next";
import { requireOwner } from "@/lib/auth";

// Private pages are always rendered per request, never pre-built.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  await requireOwner();
  return <div className="min-h-dvh">{children}</div>;
}
