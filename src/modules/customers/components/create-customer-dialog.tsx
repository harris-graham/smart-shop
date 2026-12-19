"use client";

import { messages } from "@/shared/i18n/fr";
import { FormDialog } from "@/shared/ui/form-dialog";
import { createCustomerAction } from "../actions";
import { CustomerFields } from "./customer-fields";

type CreateCustomerDialogProps = {
  triggerLabel?: string;
  /** Receives the new customer's id, e.g. to select it in a form. */
  onCreated?: (customerId: number) => void;
};

export function CreateCustomerDialog({
  triggerLabel = messages.common.add,
  onCreated,
}: CreateCustomerDialogProps) {
  return (
    <FormDialog
      title={messages.customers.addTitle}
      triggerLabel={triggerLabel}
      submitLabel={messages.common.add}
      action={createCustomerAction}
      onSuccess={(data) => onCreated?.(data.id)}
    >
      <CustomerFields />
    </FormDialog>
  );
}
