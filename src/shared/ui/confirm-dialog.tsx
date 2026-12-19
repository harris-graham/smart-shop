"use client";

import { useState, useTransition } from "react";
import { messages } from "../i18n/fr";
import type { ActionResult } from "../lib/result";
import { Button } from "./button";
import { Dialog } from "./dialog";

type ConfirmDialogProps = {
  title: string;
  question: string;
  triggerLabel?: string;
  /** Runs the destructive action; a failure message is shown inside the dialog. */
  onConfirm: () => Promise<ActionResult<unknown>>;
};

export function ConfirmDialog({
  title,
  question,
  triggerLabel = messages.common.delete,
  onConfirm,
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const close = () => {
    setOpen(false);
    setError(null);
  };

  const confirm = () =>
    startTransition(async () => {
      const result = await onConfirm();
      if (result.ok) close();
      else setError(result.message);
    });

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
      <Dialog open={open} title={title} tone="danger" onClose={close}>
        <div className="px-5 py-4">
          <p className="text-center text-sm text-red-700">{question}</p>
          {error ? (
            <p role="alert" className="mt-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <Button variant="danger" disabled={pending} onClick={confirm}>
            {messages.common.delete}
          </Button>
          <Button variant="secondary" onClick={close}>
            {messages.common.close}
          </Button>
        </div>
      </Dialog>
    </>
  );
}
