"use server";

import * as z from "zod";
import { check, ownerAction } from "@/lib/actions/owner-action";

export async function setMessageRead(messageId: string, isRead: boolean) {
  return ownerAction(isRead ? "Marked as read" : "Marked as unread", async (supabase) => {
    check(
      await supabase
        .from("contact_messages")
        .update({ is_read: z.boolean().parse(isRead) })
        .eq("id", z.uuid().parse(messageId)),
    );
  });
}

export async function deleteMessage(messageId: string) {
  return ownerAction("Message deleted", async (supabase) => {
    check(await supabase.from("contact_messages").delete().eq("id", z.uuid().parse(messageId)));
  });
}
