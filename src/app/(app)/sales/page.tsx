import { requirePageUser } from "@/modules/auth";
import { listSales } from "@/modules/sales";
import { SalesTable } from "@/modules/sales/client";
import { messages } from "@/shared/i18n/fr";
import { PageHeader } from "@/shared/ui/page-header";

export default async function SalesPage() {
  await requirePageUser("admin");
  const sales = await listSales();
  return (
    <>
      <PageHeader title={messages.sales.title} />
      <SalesTable sales={sales} />
    </>
  );
}
