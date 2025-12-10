import React from "react";


export default function VerificationTable({ requests = [], setSelectedRequest }) {

  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left font-semibold">Student</th>
            <th className="p-3 text-left font-semibold">Submitted</th>
            <th className="p-3 text-left font-semibold">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>


        <tbody>
          {requests.map((r) => (
            <tr key={r.id} className="border-b hover:bg-gray-50 transition">
              <td className="p-3">
                <div className="font-medium">{r.students?.name || "—"}</div>
                <div className="text-xs text-gray-500">{r.students?.email || "—"}</div>
              </td>

              <td className="p-3">{r.created_at ? new Date(r.created_at).toLocaleString() : "—"}</td>


              <td className="p-3">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    r.status === "approved" ? "bg-green-100 text-green-700" : r.status === "rejected" ? "bg-red-100 text-red-700" : "bg-yellow-100 text-yellow-700"
                  }`}
                >
                  {r.status}
                </span>
              </td>


              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedRequest(r)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}


          {requests.length === 0 && (
            <tr>
              <td className="p-3 text-center text-gray-500" colSpan={4}>
                No verification requests.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

}