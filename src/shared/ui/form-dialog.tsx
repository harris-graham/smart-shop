"use client";

import { type ReactNode, useActionState, useEffect, useState } from "react";
import { messages } from "../i18n/fr";
import type { ActionResult } from "../lib/result";
import { Button, type ButtonVariant } from "./button";
import { Dialog } from "./dialog";
import { FormErrorsProvider } from "./form";

type FormAction<T> = (
  previous: ActionResult<T> | null,
  formData: FormData,
) => Promise<ActionResult<T>>;

type FormDialogProps<T> = {
  title: string;
  triggerLabel: string;
  triggerVariant?: ButtonVariant;
  submitLabel?: string;
  tone?: "default" | "danger" | "warning" | "success";
  action: FormAction<T>;
  /** Called with the action's data after a successful submit, before the dialog closes. */
  onSuccess?: (data: T) => void;
  children: ReactNode;
};

type FormBodyProps<T> = Pick<
  FormDialogProps<T>,
  "action" | "onSuccess" | "children" | "submitLabel"
> & {
  variant: ButtonVariant;
  onDone: () => void;
};

function FormBody<T>({
  action,
  onSuccess,
  children,
  submitLabel,
  variant,
  onDone,
}: FormBodyProps<T>) {
  const [state, formAction, pending] = useActionState(action, null);

  useEffect(() => {
    if (state?.ok) {
      onSuccess?.(state.data);
      onDone();
    }
  }, [state, onSuccess, onDone]);

  return (
    <form action={formAction}>
      <FormErrorsProvider errors={state && !state.ok ? (state.fieldErrors ?? {}) : {}}>
        <div className="px-5 py-4">
          {children}
          {state && !state.ok ? (
            <p role="alert" className="mt-2 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {state.message}
            </p>
          ) : null}
        </div>
      </FormErrorsProvider>
      <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
        <Button type="submit" variant={variant} disabled={pending}>
          {submitLabel ?? messages.common.save}
        </Button>
        <Button variant="secondary" onClick={onDone}>
          {messages.common.close}
        </Button>
      </div>
    </form>
  );
}

/** A trigger button that opens a modal form wired to a Server Action. */
export function FormDialog<T>({
  title,
  triggerLabel,
  triggerVariant = "primary",
  tone = "default",
  ...body
}: FormDialogProps<T>) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant={triggerVariant} onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Dialog open={open} title={title} tone={tone} onClose={close}>
        <FormBody {...body} variant={triggerVariant} onDone={close} />
      </Dialog>
    </>
  );
}
