import { redirect } from "next/navigation";
import { getSessionUser } from "@/modules/auth";
import { LoginForm } from "@/modules/auth/client";

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/shop");
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <LoginForm />
    </main>
  );
}
