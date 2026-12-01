"use client";

import { Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAction } from "@/components/dashboard/use-action";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteMessage, setMessageRead } from "@/lib/actions/messages";
import type { ContactMessage } from "@/lib/types";

export type InboxMessage = Omit<ContactMessage, "ip_hash">;

const dateFormat = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function MessagesList({ messages }: { messages: InboxMessage[] }) {
  const { pending, run } = useAction();
  const [deleting, setDeleting] = useState<InboxMessage | null>(null);

  if (messages.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed p-10 text-center">
        <p className="text-lg font-medium">No messages yet 📭</p>
        <p className="text-sm text-muted-foreground">
          When someone uses your contact form, it appears here.
        </p>
      </div>
    );
  }

  return (
    <>
      <ul className="space-y-3">
        {messages.map((message) => (
          <li
            key={message.id}
            className={`space-y-3 rounded-2xl border bg-card p-4 ${message.is_read ? "" : "border-primary"}`}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">
                {!message.is_read && (
                  <span className="mr-2 inline-block size-2 rounded-full bg-primary">
                    <span className="sr-only">Unread</span>
                  </span>
                )}
                {message.name}{" "}
                <span className="font-normal break-all text-muted-foreground">&lt;{message.email}&gt;</span>
              </p>
              <time dateTime={message.created_at} className="text-xs text-muted-foreground">
                {dateFormat.format(new Date(message.created_at))} UTC
              </time>
            </div>
            {message.subject && <p className="font-semibold">{message.subject}</p>}
            <p className="text-sm break-words whitespace-pre-wrap">{message.message}</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a
                  href={`mailto:${encodeURIComponent(message.email)}?subject=${encodeURIComponent(
                    `Re: ${message.subject || "your message"}`,
                  )}`}
                  onClick={() => {
                    if (!message.is_read) run(() => setMessageRead(message.id, true));
                  }}
                >
                  <Reply aria-hidden /> Reply
                </a>
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => run(() => setMessageRead(message.id, !message.is_read))}
              >
                {message.is_read ? <Mail aria-hidden /> : <MailOpen aria-hidden />}
                Mark as {message.is_read ? "unread" : "read"}
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setDeleting(message)}>
                <Trash2 aria-hidden /> Delete
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this message?</AlertDialogTitle>
            <AlertDialogDescription>
              The message from {deleting?.name} will be gone for good.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const id = deleting!.id;
                run(() => deleteMessage(id));
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
