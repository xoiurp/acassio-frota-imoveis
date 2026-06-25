export type AdminDataTableColumn<T> = {
  header: string
  render: (row: T) => React.ReactNode
}

export function AdminDataTable<T>({
  columns,
  rows,
  getRowKey,
}: {
  columns: AdminDataTableColumn<T>[]
  rows: T[]
  getRowKey: (row: T) => string
}) {
  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-smolka-border)] bg-[var(--color-smolka-surface)]">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left">
          <thead className="bg-[var(--color-smolka-surface-2)]">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.header}
                  className="px-4 py-3 font-body text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--color-smolka-text-muted)]"
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="border-t border-[var(--color-smolka-border-light)]">
                {columns.map((column) => (
                  <td key={column.header} className="px-4 py-4 align-top font-body text-sm text-[var(--color-smolka-text)]">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
