"use client";

import { useId, useState, type ReactNode } from "react";
import { useController, type Control, type FieldValues, type Path } from "react-hook-form";
import { Loader2, Plus, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type BaseProps<T extends FieldValues> = {
  control: Control<T>;
  name: Path<T>;
  label: string;
  help?: ReactNode;
};

export function TextField<T extends FieldValues>({
  control,
  name,
  label,
  help,
  multiline,
  rows,
  counter,
  ...inputProps
}: BaseProps<T> & {
  multiline?: boolean;
  rows?: number;
  /** Shows a live character count: calm up to `soft`, a warning above it, and the hard limit. */
  counter?: { soft: number; hard: number };
  placeholder?: string;
  type?: string;
  maxLength?: number;
  autoComplete?: string;
  inputMode?: "numeric" | "text";
}) {
  const { field, fieldState } = useController({ control, name });
  const id = useId();
  const Control = multiline ? Textarea : Input;

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Control
        {...inputProps}
        {...field}
        value={field.value ?? ""}
        id={id}
        aria-invalid={fieldState.invalid}
        rows={multiline ? (rows ?? 4) : undefined}
      />
      {counter && (
        <p
          aria-live="polite"
          className={`text-sm tabular-nums ${
            String(field.value ?? "").length > counter.soft ? "text-amber-600 dark:text-amber-400" : "text-muted-foreground"
          }`}
        >
          {String(field.value ?? "").length} characters. Reads best under {counter.soft}; the limit is {counter.hard}.
        </p>
      )}
      {help && <FieldDescription>{help}</FieldDescription>}
      <FieldError errors={[fieldState.error]} />
    </Field>
  );
}

export function SliderField<T extends FieldValues>({ control, name, label, help }: BaseProps<T>) {
  const { field } = useController({ control, name });

  return (
    <Field>
      <FieldLabel>
        {label}: <span className="tabular-nums">{field.value}%</span>
      </FieldLabel>
      <Slider
        aria-label={label}
        min={0}
        max={100}
        step={5}
        value={[Number(field.value ?? 0)]}
        onValueChange={([value]) => field.onChange(value)}
        className="py-2"
      />
      {help && <FieldDescription>{help}</FieldDescription>}
    </Field>
  );
}

export function SwitchField<T extends FieldValues>({ control, name, label, help }: BaseProps<T>) {
  const { field } = useController({ control, name });
  const id = useId();

  return (
    <Field orientation="horizontal">
      <div className="flex-1 space-y-1">
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {help && <FieldDescription>{help}</FieldDescription>}
      </div>
      <Switch id={id} checked={Boolean(field.value)} onCheckedChange={field.onChange} />
    </Field>
  );
}

/** A growing list of single lines, e.g. fun facts. */
export function ListField<T extends FieldValues>({
  control,
  name,
  label,
  help,
  placeholder,
  addLabel,
}: BaseProps<T> & { placeholder?: string; addLabel: string }) {
  const { field, fieldState } = useController({ control, name });
  const items: string[] = field.value ?? [];
  const errors = Array.isArray(fieldState.error) ? fieldState.error : [fieldState.error];

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel>{label}</FieldLabel>
      {help && <FieldDescription>{help}</FieldDescription>}
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex gap-2">
            <Input
              value={item}
              placeholder={placeholder}
              aria-label={`${label} ${index + 1}`}
              onChange={(event) =>
                field.onChange(items.map((v, i) => (i === index ? event.target.value : v)))
              }
              onBlur={field.onBlur}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Remove ${label} ${index + 1}`}
              onClick={() => field.onChange(items.filter((_, i) => i !== index))}
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="w-fit!"
        onClick={() => field.onChange([...items, ""])}
      >
        <Plus aria-hidden /> {addLabel}
      </Button>
      <FieldError errors={errors} />
    </Field>
  );
}

/** Short labels: type one and press Enter or comma. */
export function TagsField<T extends FieldValues>({ control, name, label, help }: BaseProps<T>) {
  const { field, fieldState } = useController({ control, name });
  const [draft, setDraft] = useState("");
  const id = useId();
  const tags: string[] = field.value ?? [];

  const add = () => {
    const tag = draft.trim().replace(/,$/, "");
    if (tag && !tags.includes(tag)) field.onChange([...tags, tag]);
    setDraft("");
  };

  return (
    <Field data-invalid={fieldState.invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1">
              {tag}
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() => field.onChange(tags.filter((t) => t !== tag))}
              >
                <X aria-hidden className="size-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}
      <Input
        id={id}
        value={draft}
        placeholder="React, then press Enter"
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === ",") {
            event.preventDefault();
            add();
          }
        }}
        onBlur={add}
      />
      {help && <FieldDescription>{help}</FieldDescription>}
      <FieldError errors={Array.isArray(fieldState.error) ? fieldState.error : [fieldState.error]} />
    </Field>
  );
}

export function SubmitButton({ pending, children }: { pending: boolean; children: ReactNode }) {
  return (
    <Button type="submit" size="lg" disabled={pending}>
      {pending && <Loader2 aria-hidden className="animate-spin" />}
      {pending ? "Saving…" : children}
    </Button>
  );
}
