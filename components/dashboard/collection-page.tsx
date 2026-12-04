import "server-only";
import { CollectionManager } from "@/components/dashboard/collection-manager";
import type { CollectionItem } from "@/components/dashboard/collections-config";
import { PageHeader } from "@/components/dashboard/page-header";
import { UpdateNeeded } from "@/components/dashboard/warnings";
import { requireOwner } from "@/lib/auth";
import { isMissingTable } from "@/lib/data/missing";
import type { CollectionName } from "@/lib/schemas";

/** Server half of the list tabs: load the rows, hand them to the editor. */
export async function CollectionPage({
  table,
  title,
  description,
}: {
  table: CollectionName;
  title: string;
  description: string;
}) {
  const { supabase } = await requireOwner();
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .order("sort_order")
    .order("created_at");

  // A portfolio set up before this list existed: explain the one-minute fix instead of crashing.
  if (error && isMissingTable(error)) {
    return (
      <>
        <PageHeader title={title} description={description} />
        <UpdateNeeded what={`the ${title.toLowerCase()} list`} />
      </>
    );
  }
  if (error) throw new Error(error.message);

  return (
    <CollectionManager
      table={table}
      items={data as CollectionItem[]}
      title={title}
      description={description}
    />
  );
}
