"use client";

import { messages } from "@/shared/i18n/fr";
import { FormDialog } from "@/shared/ui/form-dialog";
import { createProductAction } from "../actions";
import { ProductFields } from "./product-fields";

export function CreateProductDialog() {
  return (
    <FormDialog
      title={messages.products.addTitle}
      triggerLabel={messages.common.add}
      submitLabel={messages.common.add}
      action={createProductAction}
    >
      <ProductFields />
    </FormDialog>
  );
}
