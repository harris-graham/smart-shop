"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { messages } from "@/shared/i18n/fr";
import { Button } from "@/shared/ui/button";
import { FormErrorsProvider, TextField } from "@/shared/ui/form";
import { login } from "../actions";

export function LoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(login, null);

  useEffect(() => {
    if (state?.ok) {
      router.replace("/shop");
      router.refresh();
    }
  }, [state, router]);

  return (
    <form
      action={formAction}
      className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h1 className="mb-1 text-center text-2xl font-bold">{messages.app.name}</h1>
      <p className="mb-6 text-center text-slate-500">{messages.login.title}</p>
      <FormErrorsProvider errors={state && !state.ok ? (state.fieldErrors ?? {}) : {}}>
        <TextField
          label={messages.login.username}
          name="username"
          autoComplete="username"
          required
        />
        <TextField
          label={messages.login.password}
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </FormErrorsProvider>
      {state && !state.ok ? (
        <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}
      <Button type="submit" className="w-full" disabled={pending}>
        {messages.login.submit}
      </Button>
    </form>
  );
}
