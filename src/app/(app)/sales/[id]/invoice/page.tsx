import { notFound } from "next/navigation";
import { requirePageUser } from "@/modules/auth";
import { getInvoice } from "@/modules/sales";
import { InvoiceView } from "@/modules/sales/client";
import { AppError } from "@/shared/lib/errors";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePageUser();
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  try {
    return <InvoiceView invoice={await getInvoice(id, user)} />;
  } catch (error) {
    // Unknown sale or someone else's sale: do not reveal which.
    if (error instanceof AppError) notFound();
    throw error;
  }
}
