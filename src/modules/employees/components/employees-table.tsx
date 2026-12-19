"use client";

import { messages } from "@/shared/i18n/fr";
import { ConfirmDialog } from "@/shared/ui/confirm-dialog";
import { type Column, DataTable } from "@/shared/ui/data-table";
import { FormDialog } from "@/shared/ui/form-dialog";
import { deleteEmployeeAction, updateEmployeeAction } from "../actions";
import type { Employee } from "../types";
import { EmployeeFields } from "./employee-fields";

function RowActions({ employee }: { employee: Employee }) {
  const m = messages.employees;
  return (
    <div className="flex justify-center gap-1.5">
      <FormDialog
        title={m.editTitle}
        triggerLabel={messages.common.edit}
        triggerVariant="warning"
        tone="warning"
        action={updateEmployeeAction}
      >
        <EmployeeFields employee={employee} />
      </FormDialog>
      <ConfirmDialog
        title={m.deleteTitle}
        question={m.deleteQuestion(employee.name)}
        onConfirm={() => deleteEmployeeAction(null, { id: employee.id })}
      />
    </div>
  );
}

const columns: Array<Column<Employee>> = [
  {
    id: "name",
    header: messages.employees.name,
    cell: (e) => e.name,
    sortValue: (e) => e.name.toLowerCase(),
  },
  { id: "username", header: messages.employees.username, cell: (e) => e.username },
  { id: "phone", header: messages.employees.phone, cell: (e) => e.phone },
  { id: "address", header: messages.employees.address, cell: (e) => e.address },
  { id: "role", header: "Rôle", cell: (e) => (e.role === "admin" ? "Administrateur" : "Employé") },
  {
    id: "sold",
    header: messages.employees.sold,
    align: "right",
    cell: (e) => e.sold,
    sortValue: (e) => e.sold,
  },
  {
    id: "actions",
    header: messages.common.actions,
    align: "center",
    cell: (e) => <RowActions employee={e} />,
  },
];

export function EmployeesTable({ employees }: { employees: Employee[] }) {
  return (
    <DataTable
      columns={columns}
      rows={employees}
      getRowId={(e) => e.id}
      searchText={(e) => `${e.name} ${e.username} ${e.phone}`}
    />
  );
}
