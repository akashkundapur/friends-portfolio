import { MessagesList } from "@/components/dashboard/messages-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { Warnings } from "@/components/dashboard/warnings";
import { requireOwner } from "@/lib/auth";
import { getSetupWarnings } from "@/lib/setup-checks";

export default async function MessagesPage() {
  const { supabase } = await requireOwner();
  const [{ data, error }, warnings] = await Promise.all([
    supabase
      .from("contact_messages")
      .select("id, name, email, subject, message, is_read, created_at")
      .order("created_at", { ascending: false })
      .limit(200),
    getSetupWarnings(),
  ]);
  if (error) throw new Error(error.message);

  return (
    <>
      <PageHeader
        title="Messages"
        description="Everything sent through your contact form, newest first."
      />
      <Warnings warnings={warnings} />
      <MessagesList messages={data} />
    </>
  );
}
