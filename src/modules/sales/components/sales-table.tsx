"use client";

import Link from "next/link";
import { messages } from "@/shared/i18n/fr";
import { formatAriary, formatDateTime } from "@/shared/lib/money";
import { buttonClass } from "@/shared/ui/button";
import { type Column, DataTable } from "@/shared/ui/data-table";
import type { SaleSummary } from "../types";

const columns: Array<Column<SaleSummary>> = [
  {
    id: "date",
    header: messages.sales.date,
    cell: (s) => formatDateTime(s.createdAt),
    sortValue: (s) => s.createdAt.getTime(),
  },
  { id: "customer", header: messages.sales.customer, cell: (s) => s.customerName },
  { id: "employee", header: messages.sales.employee, cell: (s) => s.employeeName },
  {
    id: "items",
    header: messages.sales.items,
    align: "right",
    cell: (s) => s.itemCount,
    sortValue: (s) => s.itemCount,
  },
  {
    id: "total",
    header: messages.sales.total,
    align: "right",
    cell: (s) => formatAriary(s.total),
    sortValue: (s) => s.total,
  },
  {
    id: "actions",
    header: messages.common.actions,
    align: "center",
    cell: (s) => (
      <Link href={`/sales/${s.id}/invoice`} className={buttonClass("primary")}>
        {messages.common.view}
      </Link>
    ),
  },
];

export function SalesTable({ sales }: { sales: SaleSummary[] }) {
  return (
    <DataTable
      columns={columns}
      rows={sales}
      getRowId={(s) => s.id}
      searchText={(s) => `${s.customerName} ${s.employeeName}`}
    />
  );
}
