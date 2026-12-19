"use client";

import { messages } from "@/shared/i18n/fr";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { type Column, DataTable } from "@/shared/ui/data-table";
import { FormDialog } from "@/shared/ui/form-dialog";
import { deleteCustomerAction, updateCustomerAction } from "../actions";
import type { Customer } from "../types";
import { CustomerFields } from "./customer-fields";

function RowActions({ customer }: { customer: Customer }) {
  const m = messages.customers;
  return (
    <div className="flex justify-center gap-1.5">
      <FormDialog
        title={m.editTitle}
        triggerLabel={messages.common.edit}
        triggerVariant="warning"
        tone="warning"
        action={updateCustomerAction}
      >
        <CustomerFields customer={customer} />
      </FormDialog>
      <ConfirmDialog
        title={m.deleteTitle}
        question={m.deleteQuestion(customer.name)}
        onConfirm={() => deleteCustomerAction(null, { id: customer.id })}
      />
    </div>
  );
}

const columns: Array<Column<Customer>> = [
  {
    id: "name",
    header: messages.customers.name,
    cell: (c) => c.name,
    sortValue: (c) => c.name.toLowerCase(),
  },
  { id: "phone", header: messages.customers.phone, cell: (c) => c.phone },
  { id: "address", header: messages.customers.address, cell: (c) => c.address },
  {
    id: "purchased",
    header: messages.customers.purchases,
    align: "right",
    cell: (c) => c.purchased,
    sortValue: (c) => c.purchased,
  },
  {
    id: "actions",
    header: messages.common.actions,
    align: "center",
    cell: (c) => <RowActions customer={c} />,
  },
];

export function CustomersTable({ customers }: { customers: Customer[] }) {
  return (
    <DataTable
      columns={columns}
      rows={customers}
      getRowId={(c) => c.id}
      searchText={(c) => `${c.name} ${c.phone} ${c.address}`}
    />
  );
}
