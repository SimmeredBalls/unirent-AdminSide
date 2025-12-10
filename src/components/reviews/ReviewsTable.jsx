export default function ReviewsTable({ reviews, setSelectedReview }) {
  return (
    <div className="bg-white rounded-lg shadow-md border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="p-3 text-left font-semibold">Gadget</th>
            <th className="p-3 text-left font-semibold">Reviewer</th>
            <th className="p-3 text-left font-semibold">Rating</th>
            <th className="p-3 text-left font-semibold">Date</th>
            <th className="p-3"></th>
          </tr>
        </thead>

        <tbody>
          {reviews.map((r) => (
            <tr key={r.review_id} className="border-b hover:bg-gray-50">
              <td className="p-3">{r.gadgets?.title}</td>

              <td className="p-3">
                {r.students?.name}
                <div className="text-xs text-gray-500">{r.students?.email}</div>
              </td>

              <td className="p-3">
                ⭐ {r.rating}
              </td>

              <td className="p-3">
                {new Date(r.created_at).toLocaleDateString()}
              </td>

              <td className="p-3 text-right">
                <button
                  onClick={() => setSelectedReview(r)}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                >
                  View
                </button>
              </td>
            </tr>
          ))}

          {reviews.length === 0 && (
            <tr>
              <td className="p-3 text-center" colSpan={5}>
                No reviews found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
