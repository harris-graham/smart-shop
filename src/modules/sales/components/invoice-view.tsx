import { messages } from "@/shared/i18n/fr";
import { formatAriary, formatDateTime } from "@/shared/lib/money";
import type { Invoice } from "../types";
import { PrintButton } from "./print-button";

/** Printable invoice. Everything except the sheet itself is hidden when printing. */
export function InvoiceView({ invoice }: { invoice: Invoice }) {
  const m = messages.sales;
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 print:hidden flex justify-end">
        <PrintButton />
      </div>
      <article className="rounded-lg border border-slate-200 bg-white p-8 shadow-sm print:border-0 print:shadow-none">
        <h1 className="mb-1 text-center text-2xl font-bold">{messages.app.name}</h1>
        <p className="mb-6 text-center text-slate-500">
          {m.invoice} n° {invoice.id}
        </p>
        <dl className="mb-6 grid grid-cols-[8rem_1fr] gap-y-1 text-sm">
          <dt className="text-slate-500">{m.date}</dt>
          <dd>{formatDateTime(invoice.createdAt)}</dd>
          <dt className="text-slate-500">{m.customer}</dt>
          <dd>
            {invoice.customerName} ({invoice.customerPhone})
          </dd>
          <dt className="text-slate-500">{m.employee}</dt>
          <dd>{invoice.employeeName}</dd>
        </dl>
        <table className="mb-6 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-left">
              <th className="py-2">{m.product}</th>
              <th className="py-2 text-right">{m.unitPrice}</th>
              <th className="py-2 text-right">{m.quantity}</th>
              <th className="py-2 text-right">{m.total}</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((item) => (
              <tr
                key={`${item.productName}-${item.unitPrice}`}
                className="border-b border-slate-100"
              >
                <td className="py-2">{item.productName}</td>
                <td className="py-2 text-right">{formatAriary(item.unitPrice)}</td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatAriary(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-right text-lg font-semibold">
          {m.netToPay} : {formatAriary(invoice.total)}
        </p>
      </article>
    </div>
  );
}
