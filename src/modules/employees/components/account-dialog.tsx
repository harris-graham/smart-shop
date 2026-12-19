"use client";

import { messages } from "@/shared/i18n/fr";
import { TextField } from "@/shared/ui/form";
import { FormDialog } from "@/shared/ui/form-dialog";
import { updateOwnAccountAction } from "../actions";

/** Lets the signed-in user change their own username / password. */
export function AccountDialog({ username }: { username: string }) {
  return (
    <FormDialog
      title={messages.account.title}
      triggerLabel={messages.nav.account}
      triggerVariant="secondary"
      tone="warning"
      action={updateOwnAccountAction}
    >
      <TextField
        label={messages.employees.username}
        name="username"
        defaultValue={username}
        maxLength={30}
        required
      />
      <TextField
        label={messages.employees.password}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint={messages.account.keepPassword}
      />
    </FormDialog>
  );
}
