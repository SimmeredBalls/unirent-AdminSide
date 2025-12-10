export default function ReportsTable({ reports, setSelectedReport }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3">Type</th>
            <th className="p-3">Reporter</th>
            <th className="p-3">Reported User</th>
            <th className="p-3">Priority</th>
            <th className="p-3">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {reports.map((r) => (
            <tr key={r.report_id} className="border-b hover:bg-gray-50">
              <td className="p-3 capitalize">{r.report_type}</td>

              <td className="p-3">
                {r.reporter?.name}
                <div className="text-xs text-gray-500">{r.reporter?.email}</div>
              </td>

              <td className="p-3">
                {r.reported_user?.name}
                <div className="text-xs text-gray-500">{r.reported_user?.email}</div>
              </td>

              <td className="p-3 capitalize">
                <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                  {r.priority}
                </span>
              </td>

              <td className="p-3 capitalize">
                <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                  {r.status}
                </span>
              </td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedReport(r)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}

          {reports.length === 0 && (
            <tr>
              <td className="p-3 text-center" colSpan={6}>
                No reports found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
