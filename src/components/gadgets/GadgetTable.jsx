import React from "react";

export default function GadgetTable({ gadgets = [], setSelectedGadget }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left font-semibold">Title</th>
            <th className="p-3 text-left font-semibold">Owner</th>
            <th className="p-3 text-left font-semibold">Category</th>
            <th className="p-3 text-left font-semibold">Price/Day</th>
            <th className="p-3 text-left font-semibold">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {gadgets.map((g) => (
            <tr key={g.gadget_id} className="border-b hover:bg-gray-50 transition">
              <td className="p-3">{g.title}</td>

              <td className="p-3">
                <div>{g.owner?.name || "—"}</div>
                <div className="text-xs text-gray-500">{g.owner?.email || "—"}</div>
              </td>

              <td className="p-3">{g.category || "—"}</td>
              <td className="p-3">₱{g.price_per_day ?? "—"}</td>

              <td className="p-3 capitalize">
                <span
                  className={`px-2 py-1 rounded text-xs ${
                    g.status === "available"
                      ? "bg-green-100 text-green-700"
                      : g.status === "unavailable"
                      ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {g.status}
                </span>
              </td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedGadget?.(g)}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}

          {gadgets.length === 0 && (
            <tr>
              <td className="p-3 text-center text-gray-500" colSpan={6}>
                No gadgets found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
