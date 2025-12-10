// src/components/students/StudentTable.jsx
export default function StudentTable({ students, setSelectedStudent }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left font-semibold">Name</th>
            <th className="p-3 text-left font-semibold">Email</th>
            <th className="p-3 text-left font-semibold">Major</th>
            <th className="p-3 text-left font-semibold">Year</th>
            <th className="p-3 text-left font-semibold">Verified</th>
            <th className="p-3 text-left font-semibold">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {students.map((s) => (
            <tr key={s.student_id} className="border-b hover:bg-gray-50 transition">
              <td className="p-3">{s.name}</td>
              <td className="p-3">{s.email}</td>
              <td className="p-3">{s.major || "—"}</td>
              <td className="p-3">{s.year_level ?? "—"}</td>

              <td className="p-3">
                {s.is_verified ? (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-xs">Verified</span>
                ) : (
                  <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs">Pending</span>
                )}
              </td>

              <td className="p-3 capitalize">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    s.status === "active"
                      ? "bg-green-100 text-green-700"
                      : s.status === "banned"
                      ? "bg-red-100 text-red-700"
                      : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {s.status}
                </span>
              </td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedStudent(s)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}
          {students.length === 0 && (
            <tr>
              <td className="p-3 text-center" colSpan={7}>
                No students found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
