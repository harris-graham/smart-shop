"use client";

import { messages } from "@/shared/i18n/fr";
import { Button } from "@/shared/ui/button";

export function PrintButton() {
  return (
    <Button variant="dark" onClick={() => window.print()}>
      {messages.common.print}
    </Button>
  );
}
