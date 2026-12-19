"use client";

import { messages } from "@/shared/i18n/fr";
import { FormDialog } from "@/shared/ui/form-dialog";
import { createEmployeeAction } from "../actions";
import { EmployeeFields } from "./employee-fields";

export function CreateEmployeeDialog() {
  return (
    <FormDialog
      title={messages.employees.addTitle}
      triggerLabel={messages.common.add}
      submitLabel={messages.common.add}
      action={createEmployeeAction}
    >
      <EmployeeFields />
    </FormDialog>
  );
}
