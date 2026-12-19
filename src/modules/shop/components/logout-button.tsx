"use client";

import { logout } from "@/modules/auth/client";
import { messages } from "@/shared/i18n/fr";
import { Button } from "@/shared/ui/button";
import { useCartStore } from "../store";

/** Signs out and wipes the locally persisted cart so the next user starts clean. */
export function LogoutButton() {
  const clear = useCartStore((state) => state.clear);
  return (
    <form
      action={async () => {
        clear();
        await logout();
      }}
    >
      <Button type="submit" variant="dark">
        {messages.nav.logout}
      </Button>
    </form>
  );
}
