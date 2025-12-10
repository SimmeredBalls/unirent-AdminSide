export default function RentalsTable({ rentals, setSelectedRental }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left font-semibold">Gadget</th>
            <th className="p-3 text-left font-semibold">Qty</th>
            <th className="p-3 text-left font-semibold">Renter</th>
            <th className="p-3 text-left font-semibold">Owner</th>
            <th className="p-3 text-left font-semibold">Start</th>
            <th className="p-3 text-left font-semibold">End</th>
            <th className="p-3 text-left font-semibold">Status</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {rentals.map((r) => (
            <tr key={r.rental_id} className="border-b hover:bg-gray-50">
              <td className="p-3">
                {r.gadgets?.title}
                <div className="text-xs text-gray-500">
                  ₱{r.gadgets?.price_per_day}/day
                </div>
              </td>

              <td className="p-3 font-bold">{r.quantity_rented}</td>

              <td className="p-3">
                {r.renter?.name}
                <div className="text-xs text-gray-500">{r.renter?.email}</div>
              </td>

              <td className="p-3">
                {r.owner?.name}
                <div className="text-xs text-gray-500">{r.owner?.email}</div>
              </td>

              <td className="p-3">{new Date(r.start_date).toLocaleDateString()}</td>
              <td className="p-3">{new Date(r.end_date).toLocaleDateString()}</td>

              <td className="p-3 capitalize">
                <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                  {r.status}
                </span>
              </td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedRental(r)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}

          {rentals.length === 0 && (
            <tr>
              <td className="p-3 text-center" colSpan={8}>
                No rentals found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
