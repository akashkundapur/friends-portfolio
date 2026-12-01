import "server-only";
import { CollectionManager } from "@/components/dashboard/collection-manager";
import type { CollectionItem } from "@/components/dashboard/collections-config";
import { requireOwner } from "@/lib/auth";
import type { CollectionName } from "@/lib/schemas";

/** Server half of the four list tabs: load the rows, hand them to the editor. */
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
