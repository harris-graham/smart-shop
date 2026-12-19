"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { messages } from "@/shared/i18n/fr";
import { AppError } from "@/shared/lib/errors";
import { createAction } from "./action";
import { getAuth } from "./auth";

const loginSchema = z.object({
  username: z.string().trim().min(1, messages.errors.required),
  password: z.string().min(1, messages.errors.required),
});

export const login = createAction({
  access: "public",
  schema: loginSchema,
  handler: async ({ username, password }) => {
    try {
      await getAuth().api.signInUsername({
        body: { username, password },
        headers: await headers(),
      });
    } catch {
      throw new AppError("unauthenticated", messages.login.invalid);
    }
    return null;
  },
});

export async function logout(): Promise<void> {
  await getAuth().api.signOut({ headers: await headers() });
  redirect("/login");
}
