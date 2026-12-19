import { requirePageUser } from "@/modules/auth";
import { listCustomers } from "@/modules/customers";
import { CreateCustomerDialog, CustomersTable } from "@/modules/customers/client";
import { messages } from "@/shared/i18n/fr";
import { PageHeader } from "@/shared/ui/page-header";

export default async function CustomersPage() {
  await requirePageUser();
  const customers = await listCustomers();
  return (
    <>
      <PageHeader title={messages.customers.title}>
        <CreateCustomerDialog />
      </PageHeader>
      <CustomersTable customers={customers} />
    </>
  );
}
