import { requirePageUser } from "@/modules/auth";
import { listProducts } from "@/modules/products";
import { CreateProductDialog, ProductsTable } from "@/modules/products/client";
import { messages } from "@/shared/i18n/fr";
import { PageHeader } from "@/shared/ui/page-header";

export default async function ProductsPage() {
  await requirePageUser();
  const products = await listProducts();
  return (
    <>
      <PageHeader title={messages.products.title}>
        <CreateProductDialog />
      </PageHeader>
      <ProductsTable products={products} />
    </>
  );
}
