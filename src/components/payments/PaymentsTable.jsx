export default function PaymentsTable({ payments, setSelectedPayment }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left">Gadget</th>
            <th className="p-3 text-left">Renter</th>
            <th className="p-3 text-left">Amount</th>
            <th className="p-3 text-left">Method</th>
            <th className="p-3 text-left">Status</th>
            <th className="p-3 text-left">Date</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {payments.map((p) => (
            <tr key={p.payment_id} className="border-b hover:bg-gray-50">
              <td className="p-3">{p.rentals?.gadgets?.title}</td>
              <td className="p-3">
                {p.rentals?.renter?.name}
                <div className="text-xs text-gray-500">
                  {p.rentals?.renter?.email}
                </div>
              </td>
              <td className="p-3">₱{p.amount}</td>
              <td className="p-3 capitalize">{p.method}</td>
              <td className="p-3 capitalize">
                <span className="px-2 py-1 bg-gray-200 rounded text-xs">
                  {p.status}
                </span>
              </td>
              <td className="p-3">{new Date(p.created_at).toLocaleDateString()}</td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedPayment(p)}
                  className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                >
                  View
                </button>
              </td>
            </tr>
          ))}

          {payments.length === 0 && (
            <tr>
              <td colSpan={7} className="p-3 text-center">
                No payments found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
