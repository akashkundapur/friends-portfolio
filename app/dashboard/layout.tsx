import type { Metadata } from "next";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireOwner } from "@/lib/auth";
import { getMissingEnv } from "@/lib/env";

// Private pages are always rendered per request, never pre-built.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  if (getMissingEnv().length > 0) return null;

  const { supabase } = await requireOwner();
  const { count } = await supabase
    .from("contact_messages")
    .select("id", { count: "exact", head: true })
    .eq("is_read", false);

  return <DashboardShell unread={count ?? 0}>{children}</DashboardShell>;
}
