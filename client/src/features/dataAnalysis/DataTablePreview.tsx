import { Card } from '../../shared/components/Card'

export function DataTablePreview({
  columns,
  rows,
}: {
  columns: string[]
  rows: Record<string, unknown>[]
}) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-white/30 bg-white/35 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-950/15">
        <div className="font-semibold">Dataset preview</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">
          Showing {rows.length} rows • {columns.length} columns
        </div>
      </div>

      <div className="max-h-[420px] overflow-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="sticky top-0 z-10 bg-white/70 backdrop-blur dark:bg-slate-950/50">
            <tr>
              {columns.map((c) => (
                <th
                  key={c}
                  className="whitespace-nowrap border-b border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-300"
                >
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, idx) => (
              <tr
                key={idx}
                className="odd:bg-white/40 even:bg-white/25 dark:odd:bg-slate-950/20 dark:even:bg-slate-950/10"
              >
                {columns.map((c) => (
                  <td
                    key={c}
                    className="max-w-[260px] truncate border-b border-slate-100 px-3 py-2 text-slate-700 dark:border-slate-900 dark:text-slate-200"
                    title={String(r[c] ?? '')}
                  >
                    {String(r[c] ?? '')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

