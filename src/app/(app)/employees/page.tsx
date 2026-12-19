import { requirePageUser } from "@/modules/auth";
import { listEmployees } from "@/modules/employees";
import { CreateEmployeeDialog, EmployeesTable } from "@/modules/employees/client";
import { messages } from "@/shared/i18n/fr";
import { PageHeader } from "@/shared/ui/page-header";

export default async function EmployeesPage() {
  await requirePageUser("admin");
  const employees = await listEmployees();
  return (
    <>
      <PageHeader title={messages.employees.title}>
        <CreateEmployeeDialog />
      </PageHeader>
      <EmployeesTable employees={employees} />
    </>
  );
}
