"use client";

import { type ReactNode, useEffect, useRef } from "react";
import { messages } from "../i18n/fr";

type DialogProps = {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  tone?: "default" | "danger" | "warning" | "success";
};

const tones = {
  default: "text-blue-700",
  danger: "text-red-700",
  warning: "text-amber-600",
  success: "text-green-700",
};

/** Modal built on the native <dialog> element (focus trap and Esc handling come for free). */
export function Dialog({ open, title, onClose, children, tone = "default" }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      className="m-auto w-full max-w-lg rounded-lg p-0 shadow-xl backdrop:bg-black/50"
    >
      {open ? (
        <div>
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
            <h2 className={`text-lg font-semibold ${tones[tone]}`}>{title}</h2>
            <button
              type="button"
              aria-label={messages.common.close}
              onClick={onClose}
              className="text-2xl leading-none text-slate-500 hover:text-slate-800"
            >
              ×
            </button>
          </div>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
