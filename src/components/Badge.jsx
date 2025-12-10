export default function Badge({ status }) {
  const colors = {
    pending: "bg-yellow-100 text-yellow-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    active: "bg-blue-100 text-blue-700",
    completed: "bg-gray-100 text-gray-700",
  };

  return (
    <span className={`px-2 py-1 text-xs rounded-md font-medium ${colors[status] || "bg-gray-100"}`}>
      {status}
    </span>
  );
}
