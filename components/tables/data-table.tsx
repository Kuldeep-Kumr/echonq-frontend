import { Badge } from "@/components/ui/badge";

export type Column<T> = {
  key: keyof T | string;
  header: string;
  render?: (row: T) => React.ReactNode;
};

export function DataTable<T extends Record<string, unknown>>({ columns, rows }: { columns: Column<T>[]; rows: T[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="border-b border-border text-xs uppercase tracking-[0.12em] text-muted-foreground">
          <tr>
            {columns.map((column) => (
              <th key={String(column.key)} className="px-4 py-3 font-semibold">{column.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={String(row.id ?? index)} className="border-b border-border/70 last:border-0">
              {columns.map((column) => (
                <td key={String(column.key)} className="px-4 py-3 align-top">
                  {column.render ? column.render(row) : String(row[column.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 ? <div className="p-6 text-center text-sm text-muted-foreground">No records returned by the API.</div> : null}
    </div>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  const value = status ?? "unknown";
  const tone = value.includes("critical") || value.includes("failed") ? "danger" : value.includes("open") || value.includes("pending") ? "warning" : "success";
  return <Badge tone={tone}>{value}</Badge>;
}
