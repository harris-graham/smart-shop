"use client";

import { messages } from "@/shared/i18n/fr";
import { SelectField, TextField } from "@/shared/ui/form";
import type { Employee } from "../types";

export function EmployeeFields({ employee }: { employee?: Employee }) {
  const m = messages.employees;
  return (
    <>
      {employee ? <input type="hidden" name="id" value={employee.id} /> : null}
      <TextField label={m.name} name="name" defaultValue={employee?.name} maxLength={60} required />
      <TextField label={m.phone} name="phone" defaultValue={employee?.phone} maxLength={20} />
      <TextField
        label={m.address}
        name="address"
        defaultValue={employee?.address}
        maxLength={100}
      />
      <TextField
        label={m.username}
        name="username"
        defaultValue={employee?.username}
        maxLength={30}
        required
      />
      <TextField
        label={m.password}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        required={!employee}
        hint={employee ? m.keepPassword : undefined}
      />
      <SelectField
        label="Rôle"
        name="role"
        defaultValue={employee?.role ?? "employee"}
        options={[
          { value: "employee", label: "Employé" },
          { value: "admin", label: "Administrateur" },
        ]}
      />
    </>
  );
}
