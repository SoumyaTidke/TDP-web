// columns = [{ key: "id", label: "Case", render?: (row) => <jsx/> }]
export default function DataTable({ columns, rows, rowKey = "id", emptyText = "Nothing here yet." }) {
  if (!rows.length) {
    return (
      <div className="card text-center text-muted">
        <p>{emptyText}</p>
      </div>
    );
  }

  const cell = (col, row) => (col.render ? col.render(row) : row[col.key]);

  return (
    <>
      {/* Desktop / tablet: real table */}
      <div className="hidden overflow-x-auto rounded-card border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-page text-muted">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-4 py-3 font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[rowKey]} className="border-b border-line last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className="px-4 py-3">
                    {cell(c, row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked cards */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={row[rowKey]} className="card space-y-2">
            {columns.map((c) => (
              <div key={c.key} className="flex justify-between gap-3 text-sm">
                <span className="font-semibold text-muted">{c.label}</span>
                <span className="text-right">{cell(c, row)}</span>
              </div>
            ))}
          </li>
        ))}
      </ul>
    </>
  );
}