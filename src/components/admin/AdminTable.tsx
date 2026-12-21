import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AdminTableColumn } from "@/types/admin";
import { EmptyState } from "./EmptyState";
import { Skeleton } from "./LoadingState";

type AdminTableProps<T> = {
  columns: AdminTableColumn<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  /** Shown instead of the table when `rows` is empty. */
  empty?: ReactNode;
  loading?: boolean;
  caption?: string;
  /** Viewport width from which the table replaces the card list. Default `md`. */
  tableFrom?: "md" | "lg" | "xl";
};

const showTableClasses = {
  // overflow-x only — avoid overflow-y clipping that hides row action menus
  md: "hidden md:block md:overflow-x-auto md:overflow-y-visible",
  lg: "hidden lg:block lg:overflow-x-auto lg:overflow-y-visible",
  xl: "hidden xl:block xl:overflow-x-auto xl:overflow-y-visible",
} as const;

const hideCardsClasses = {
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
} as const;

/**
 * Presentational and server-component friendly: columns use render functions, so
 * do not pass this from a Server Component into a Client Component.
 *
 * md and up: a regular table. Below md: each row becomes a card, so the page
 * never needs horizontal scrolling on phones.
 */
export function AdminTable<T>({
  columns,
  rows,
  getRowKey,
  empty,
  loading,
  caption,
  tableFrom = "md",
}: AdminTableProps<T>) {
  const tableShellClass =
    "min-w-0 overflow-x-auto overflow-y-visible rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]";

  if (loading) {
    return (
      <div className={cn(tableShellClass, "space-y-3 p-4")} role="status" aria-label="Loading table">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-10 w-full" />
        ))}
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className={tableShellClass}>
        {empty ?? <EmptyState title="Nothing to show yet" />}
      </div>
    );
  }

  const primaryColumn = columns.find((column) => column.primary) ?? columns[0];
  const detailColumns = columns.filter((column) => column !== primaryColumn);

  return (
    <>
      <div className={cn(showTableClasses[tableFrom], tableShellClass)}>
        <table className="w-full text-left text-sm">
          {caption && <caption className="sr-only">{caption}</caption>}
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold tracking-wide text-[#64748B] uppercase">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "px-4 py-3 font-semibold whitespace-nowrap",
                    column.align === "right" && "text-right",
                    column.className,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                className="transition-colors hover:bg-slate-50/80"
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      "px-4 py-3.5 align-middle text-[#0F172A]",
                      column.align === "right" && "text-right tabular-nums",
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul
        className={cn(
          "grid grid-cols-1 gap-3",
          hideCardsClasses[tableFrom],
        )}
      >
        {rows.map((row) => (
          <li
            key={getRowKey(row)}
            className="min-w-0 space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
          >
            <div className="min-w-0 font-semibold break-words text-[#0F172A]">
              {primaryColumn.cell(row)}
            </div>
            <dl className="space-y-2.5 text-sm">
              {detailColumns.map((column) => (
                <div
                  key={column.key}
                  className="flex items-center justify-between gap-3"
                >
                  <dt className="shrink-0 text-xs font-medium text-[#64748B]">
                    {column.header || <span className="sr-only">Actions</span>}
                  </dt>
                  <dd
                    className={cn(
                      "min-w-0 max-w-[75%] text-right break-words text-[#0F172A]",
                      column.align === "right" && "tabular-nums",
                    )}
                  >
                    {column.cell(row)}
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}
