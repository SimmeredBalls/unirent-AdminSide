import { useState, useContext } from "react";
import { supabase } from "../../lib/supabase";
import { AuthContext } from "../../context/AuthContext";

export default function ReportModal({ report, onClose, onUpdated }) {
  // 1. Context & Derived Data
  const { admin } = useContext(AuthContext);
  const currentAdminId = admin?.admin_id;
  const adminUsername = report.admin_users?.username; // Helper for display

  // 2. State
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(report.status);
  const [adminAction, setAdminAction] = useState(report.admin_action || "");

  // 3. Handlers
  const updateReport = async () => {
    // Critical Check: Ensure Admin is authenticated
    if (!currentAdminId) {
      alert("Error: Admin user not authenticated. Please log in.");
      return;
    }

    setLoading(true);

    const { error } = await supabase
      .from("reports")
      .update({
        status,
        admin_action: adminAction,
        // Use the ID from AuthContext
        handled_by: currentAdminId,
      })
      .eq("report_id", report.report_id);

    setLoading(false);

    if (error) {
      console.error(error);
      alert("Failed to update report.");
      return;
    }

    onUpdated();
    onClose();
  };

  // 4. Render (JSX)
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-xl rounded-lg shadow-lg p-6 overflow-auto max-h-[90vh]">

        <h2 className="text-xl font-bold mb-4">Report Details</h2>

        {/* Report Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Type:</strong> {report.report_type}</p>
            <p><strong>Priority:</strong> {report.priority}</p>
            <p>
              <strong>Status:</strong>
              <span className="capitalize ml-1 font-semibold">{report.status}</span>
            </p>
            <p>
              <strong>Last Handled By:</strong>
              <span className="capitalize ml-1 text-gray-600">{adminUsername || "N/A"}</span>
            </p>
          </div>

          <div>
            <p><strong>Created:</strong> {new Date(report.created_at).toLocaleString()}</p>
            {report.updated_at && (
              <p><strong>Updated:</strong> {new Date(report.updated_at).toLocaleString()}</p>
            )}
            {/* Display relevant linked data */}
            {report.gadgets && (
              <p className="mt-2">
                <strong>Gadget:</strong> {report.gadgets.title}
              </p>
            )}
            {report.rentals && (
              <p>
                <strong>Rental ID:</strong> {report.rentals.rental_id.substring(0, 8)}
              </p>
            )}
          </div>
        </div>

        {/* People & Message */}
        <div className="mt-6 border-t pt-4">
          <h3 className="font-semibold mb-2">Reporter</h3>
          <div className="bg-gray-50 p-3 rounded mb-2">
            <p>{report.reporter?.name}</p>
            <p className="text-xs text-gray-600">{report.reporter?.email}</p>
          </div>

          <h3 className="font-semibold mb-2">Reported User</h3>
          <div className="bg-gray-50 p-3 rounded mb-2">
            <p>{report.reported_user?.name}</p>
            <p className="text-xs text-gray-600">{report.reported_user?.email}</p>
          </div>

          <p className="mt-4"><strong>Report Message:</strong></p>
          <blockquote className="border-l-4 border-gray-300 pl-3 italic text-gray-700">
            {report.message}
          </blockquote>

          {/* Evidence */}
          {report.evidence?.length > 0 && (
            <div className="mt-4">
              <h3 className="font-semibold mb-2">Evidence</h3>
              <div className="grid grid-cols-2 gap-2">
                {report.evidence.map((img, i) => (
                  <img key={i} src={img} className="rounded shadow object-cover h-32 w-full" alt={`Report evidence ${i + 1}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Admin Action Form */}
        <div className="mt-6 border-t pt-4">
          <label className="text-sm font-medium">Admin Action / Notes</label>
          <textarea
            className="w-full mt-2 p-2 border rounded"
            rows={4}
            value={adminAction}
            onChange={(e) => setAdminAction(e.target.value)}
          />
        </div>

        {/* Status Dropdown */}
        <div className="mt-4">
          <label className="text-sm font-medium">Update Status</label>
          <select
            className="w-full mt-2 p-2 border rounded"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>

        {/* Actions Buttons */}
        <div className="mt-6 grid grid-cols-1 gap-2">
          <button
            onClick={updateReport}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>

          <button
            onClick={onClose}
            className="w-full bg-gray-200 text-black py-2 rounded hover:bg-gray-300"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}