"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useController, useForm, type Control, type FieldValues } from "react-hook-form";
import type * as z from "zod";
import { COLLECTIONS, type CollectionItem, type FieldConfig } from "@/components/dashboard/collections-config";
import { SliderField, SubmitButton, SwitchField, TagsField, TextField } from "@/components/dashboard/form-fields";
import { ImageUploader } from "@/components/dashboard/image-uploader";
import { PageHeader } from "@/components/dashboard/page-header";
import { SortableList } from "@/components/dashboard/sortable-list";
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { deleteItem, reorderItems, saveItem } from "@/lib/actions/collections";
import { COLLECTION_SCHEMAS, type CollectionName } from "@/lib/schemas";

function ImageField({ control, config }: { control: Control<FieldValues>; config: FieldConfig }) {
  const { field } = useController({ control, name: config.name });

  return (
    <Field>
      <FieldLabel>{config.label}</FieldLabel>
      <ImageUploader
        bucket={config.image?.bucket ?? "project-images"}
        label={config.image?.round ? "photo" : "image"}
        aspect={config.image?.aspect ?? 16 / 10}
        maxWidth={config.image?.round ? 640 : 1600}
        round={config.image?.round}
        value={field.value}
        onChange={(url) => field.onChange(url ?? "")}
      />
      {config.help && <FieldDescription>{config.help}</FieldDescription>}
    </Field>
  );
}

function ItemForm({
  table,
  item,
  onDone,
}: {
  table: CollectionName;
  item: CollectionItem | null;
  onDone: () => void;
}) {
  const { fields, defaults, singular } = COLLECTIONS[table];
  const { pending, run } = useAction();

  // Edit only the fields this form shows; NULLs become empty inputs.
  const values = Object.fromEntries(
    Object.entries(defaults).map(([key, fallback]) => [
      key,
      (item as Record<string, unknown> | null)?.[key] ?? fallback,
    ]),
  );
  const schema = COLLECTION_SCHEMAS[table] as unknown as z.ZodType<FieldValues, FieldValues>;
  const form = useForm<FieldValues>({ resolver: zodResolver(schema), defaultValues: values });

  return (
    <form
      noValidate
      onSubmit={form.handleSubmit((data) => run(() => saveItem(table, item?.id ?? null, data), onDone))}
    >
      <FieldGroup>
        {fields.map((config) => {
          const props = {
            control: form.control,
            name: config.name,
            label: config.label,
            help: config.help,
          };
          switch (config.kind) {
            case "slider":
              return <SliderField key={config.name} {...props} />;
            case "switch":
              return <SwitchField key={config.name} {...props} />;
            case "tags":
              return <TagsField key={config.name} {...props} />;
            case "image":
              return <ImageField key={config.name} control={form.control} config={config} />;
            default:
              return (
                <TextField
                  key={config.name}
                  {...props}
                  placeholder={config.placeholder}
                  multiline={config.kind === "textarea"}
                />
              );
          }
        })}
        <SubmitButton pending={pending}>{item ? "Save changes" : `Add ${singular}`}</SubmitButton>
      </FieldGroup>
    </form>
  );
}

export function CollectionManager({
  table,
  items,
  title,
  description,
}: {
  table: CollectionName;
  items: CollectionItem[];
  title: string;
  description: string;
}) {
  const config = COLLECTIONS[table];
  const [editing, setEditing] = useState<{ item: CollectionItem | null } | null>(null);
  const [deleting, setDeleting] = useState<CollectionItem | null>(null);
  const { pending, run } = useAction();

  const addButton = (
    <Button size="lg" onClick={() => setEditing({ item: null })}>
      <Plus aria-hidden /> Add {config.singular}
    </Button>
  );

  return (
    <>
      <PageHeader title={title} description={description} action={addButton} />

      {items.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-dashed p-10 text-center">
          <p className="text-lg font-medium">{config.emptyTitle}</p>
          <p className="text-sm text-muted-foreground">{config.emptyHint}</p>
          {addButton}
        </div>
      ) : (
        <SortableList
          items={items}
          getLabel={config.title}
          onReorder={(ids) => run(() => reorderItems(table, ids))}
          renderItem={(item) => (
            <>
              {config.leading && (
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-lg">
                  {config.leading(item)}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{config.title(item)}</p>
                <p className="truncate text-sm text-muted-foreground">{config.summary(item)}</p>
              </div>
              <Button variant="ghost" size="icon-lg" aria-label={`Edit ${config.title(item)}`} onClick={() => setEditing({ item })}>
                <Pencil aria-hidden />
              </Button>
              <Button variant="ghost" size="icon-lg" aria-label={`Delete ${config.title(item)}`} onClick={() => setDeleting(item)}>
                <Trash2 aria-hidden />
              </Button>
            </>
          )}
        />
      )}

      <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing?.item ? "Edit" : "Add"} {config.singular}
            </DialogTitle>
            <DialogDescription>Changes appear on your site as soon as you save.</DialogDescription>
          </DialogHeader>
          {editing && (
            <ItemForm
              key={editing.item?.id ?? "new"}
              table={table}
              item={editing.item}
              onDone={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleting !== null} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{deleting && config.title(deleting)}”?</AlertDialogTitle>
            <AlertDialogDescription>This can&apos;t be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={pending}
              onClick={() => {
                const id = deleting!.id;
                run(() => deleteItem(table, id));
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
