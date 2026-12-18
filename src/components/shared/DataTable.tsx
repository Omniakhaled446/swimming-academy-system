import type { ReactNode } from "react";

export interface Column<T> {
  /** Property of the row, or any id for computed columns. */
  key: keyof T | string;
  header: string;
  render?: (value: unknown, row: T) => ReactNode;
  className?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  emptyMessage?: string;
  rowKey?: (row: T, index: number) => string | number;
  minWidth?: number;
}

export default function DataTable<T>({
  columns,
  data,
  emptyMessage = "—",
  rowKey,
  minWidth = 640,
}: DataTableProps<T>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
      <table className="w-full text-start text-sm" style={{ minWidth }}>
        <thead className="bg-surface text-primary">
          <tr>
            {columns.map((column) => (
              <th
                key={String(column.key)}
                scope="col"
                className="whitespace-nowrap px-5 py-4 text-start font-bold"
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-100">
          {data.length > 0 ? (
            data.map((row, rowIndex) => (
              <tr
                key={rowKey ? rowKey(row, rowIndex) : rowIndex}
                className="transition-colors hover:bg-gray-50"
              >
                {columns.map((column) => {
                  const value = (row as Record<string, unknown>)[String(column.key)];
                  return (
                    <td
                      key={String(column.key)}
                      className={
                        column.className ??
                        "whitespace-nowrap px-5 py-4 text-gray-600"
                      }
                    >
                      {column.render ? column.render(value, row) : String(value ?? "")}
                    </td>
                  );
                })}
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-10 text-center text-gray-400"
              >
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
