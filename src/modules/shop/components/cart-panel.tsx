"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { CreateCustomerDialog } from "@/modules/customers/client";
import { checkoutAction } from "@/modules/sales/client";
import { messages } from "@/shared/i18n/fr";
import { formatAriary } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { inputClass } from "@/shared/ui/form";
import { cartTotal, priceLines } from "../cart-logic";
import { useCartStore } from "../store";
import type { ShopCustomer, ShopProduct } from "../types";

export function CartPanel({
  products,
  customers,
}: {
  products: ShopProduct[];
  customers: ShopCustomer[];
}) {
  const router = useRouter();
  const { lines, remove, clear } = useCartStore();
  const [customerId, setCustomerId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const priced = useMemo(() => priceLines(lines, products), [lines, products]);
  const total = cartTotal(priced);
  const canSell = priced.length > 0 && customerId !== "";

  const sell = () =>
    startTransition(async () => {
      setError(null);
      const result = await checkoutAction(null, {
        customerId,
        items: priced.map((line) => ({ productId: line.productId, quantity: line.quantity })),
      });
      if (!result.ok) {
        setError(result.message);
        return;
      }
      clear();
      router.push(`/sales/${result.data.saleId}/invoice`);
    });

  return (
    <aside className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-20">
      <h2 className="mb-3 text-lg font-semibold">{messages.shop.cart}</h2>
      {priced.length === 0 ? (
        <p className="text-sm text-slate-500">{messages.shop.emptyCart}</p>
      ) : (
        <ul className="mb-3 divide-y divide-slate-100">
          {priced.map((line) => (
            <li
              key={line.productId}
              className="flex items-start justify-between gap-2 py-2 text-sm"
            >
              <div>
                <p className="font-medium">{line.name}</p>
                <p className="text-slate-500">
                  {line.quantity} × {formatAriary(line.unitPrice)}
                </p>
                <p>{formatAriary(line.subtotal)}</p>
              </div>
              <Button variant="danger" onClick={() => remove(line.productId)}>
                {messages.shop.remove}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <p className="mb-4 text-right text-lg font-semibold">
        {messages.shop.total} : {formatAriary(total)}
      </p>
      <div className="mb-3 flex gap-2">
        <select
          aria-label={messages.shop.customer}
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className={inputClass}
        >
          <option value="" disabled>
            {messages.shop.chooseCustomer}
          </option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
        <CreateCustomerDialog triggerLabel="+" onCreated={(id) => setCustomerId(String(id))} />
      </div>
      {error ? (
        <p role="alert" className="mb-3 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <Button variant="success" className="w-full" disabled={!canSell || pending} onClick={sell}>
        {messages.shop.sell}
      </Button>
    </aside>
  );
}
