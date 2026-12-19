"use client";

import { type ReactNode, useMemo, useState } from "react";
import { messages } from "../i18n/fr";
import { cn } from "../lib/cn";
import { inputClass } from "./form";

export type Column<Row> = {
  id: string;
  header: string;
  cell: (row: Row) => ReactNode;
  /** When provided, the column is sortable by this value. */
  sortValue?: (row: Row) => string | number;
  align?: "left" | "right" | "center";
};

type DataTableProps<Row> = {
  columns: Array<Column<Row>>;
  rows: Row[];
  getRowId: (row: Row) => string | number;
  /** Text searched by the filter box; omit to hide the box. */
  searchText?: (row: Row) => string;
};

const alignClass = { left: "text-left", right: "text-right", center: "text-center" } as const;

export function DataTable<Row>({ columns, rows, getRowId, searchText }: DataTableProps<Row>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ id: string; direction: 1 | -1 } | null>(null);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    let result =
      needle && searchText
        ? rows.filter((r) => searchText(r).toLowerCase().includes(needle))
        : rows;
    const column = sort && columns.find((c) => c.id === sort.id);
    if (sort && column?.sortValue) {
      const value = column.sortValue;
      result = [...result].sort((a, b) => {
        const x = value(a);
        const y = value(b);
        return (x < y ? -1 : x > y ? 1 : 0) * sort.direction;
      });
    }
    return result;
  }, [rows, query, sort, columns, searchText]);

  const toggleSort = (id: string) =>
    setSort((current) =>
      current?.id === id
        ? current.direction === 1
          ? { id, direction: -1 }
          : null
        : { id, direction: 1 },
    );

  return (
    <div>
      {searchText ? (
        <input
          type="search"
          aria-label={messages.common.search}
          placeholder={messages.common.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className={cn(inputClass, "mb-3 max-w-xs")}
        />
      ) : null}
      <div className="overflow-x-auto rounded-md border border-slate-200">
        <table className="w-full text-sm">
          <thead className="bg-slate-800 text-slate-100">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  className={cn("px-3 py-2 font-medium", alignClass[column.align ?? "left"])}
                  aria-sort={
                    sort?.id === column.id
                      ? sort.direction === 1
                        ? "ascending"
                        : "descending"
                      : undefined
                  }
                >
                  {column.sortValue ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(column.id)}
                      className="font-medium"
                    >
                      {column.header}
                      {sort?.id === column.id ? (sort.direction === 1 ? " ▲" : " ▼") : ""}
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={getRowId(row)} className="border-t border-slate-200 odd:bg-slate-50">
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn("px-3 py-2", alignClass[column.align ?? "left"])}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-3 py-6 text-center text-slate-500">
                  {messages.common.noResults}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
