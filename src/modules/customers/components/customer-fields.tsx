"use client";

import { messages } from "@/shared/i18n/fr";
import { TextField } from "@/shared/ui/form";

type CustomerFieldsProps = {
  customer?: { id: number; name: string; phone: string; address: string };
};

export function CustomerFields({ customer }: CustomerFieldsProps) {
  const m = messages.customers;
  return (
    <>
      {customer ? <input type="hidden" name="id" value={customer.id} /> : null}
      <TextField label={m.name} name="name" defaultValue={customer?.name} maxLength={60} required />
      <TextField
        label={m.phone}
        name="phone"
        defaultValue={customer?.phone}
        inputMode="numeric"
        pattern="[0-9]{6,15}"
        maxLength={15}
        required
      />
      <TextField
        label={m.address}
        name="address"
        defaultValue={customer?.address}
        maxLength={100}
      />
    </>
  );
}
