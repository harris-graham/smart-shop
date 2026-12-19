import { requirePageUser } from "@/modules/auth";
import { listCustomers } from "@/modules/customers";
import { listProducts } from "@/modules/products";
import { ShopView } from "@/modules/shop/client";
import { messages } from "@/shared/i18n/fr";
import { PageHeader } from "@/shared/ui/page-header";

export default async function ShopPage() {
  await requirePageUser();
  const [products, customers] = await Promise.all([listProducts(), listCustomers()]);
  return (
    <>
      <PageHeader title={messages.shop.title} />
      <ShopView products={products} customers={customers.map(({ id, name }) => ({ id, name }))} />
    </>
  );
}
