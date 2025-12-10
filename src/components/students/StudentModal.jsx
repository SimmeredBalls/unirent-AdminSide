// src/components/students/StudentModal.jsx (FIXED)
import { useEffect, useState, useContext } from "react"; // 🚨 IMPORT useContext
import { supabase } from "../../lib/supabase";
import { AuthContext } from "../../context/AuthContext"; // 🚨 IMPORT AuthContext

// const DUMMY_ADMIN_ID = "12345678-abcd-ef01-2345-67890abcdeff"; // ❌ REMOVE DUMMY

export default function StudentModal({ student, onClose, onUpdate }) {
    // 🚨 Use AuthContext to get the current Admin's ID
    const { admin } = useContext(AuthContext); 
    const currentAdminId = admin?.admin_id; 

  const [verReq, setVerReq] = useState(null);
  const [loading, setLoading] = useState(false);
  // NEW STATE: For saving the admin notes/reason for ban/status change
  const [adminNotes, setAdminNotes] = useState(student.admin_notes || "");

  // Fetch verification request for this student
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      // Using schema's correct ID and document_uris for consistency
      const { data, error } = await supabase
        .from("verification_requests")
        .select("id, document_uris, admin_notes, status, created_at, reviewed_at")
        .eq("student_id", student.student_id)
        .order("created_at", { ascending: false })
        .limit(1);

      if (!error && mounted && data && data.length > 0) {
        setVerReq(data[0]);
      } else {
        setVerReq(null);
      }
    };
    load();
    return () => (mounted = false);
  }, [student.student_id]);

  // --- ACTIONS ---

  // Shared function for ban/unban to enforce accountability
  const updateStudentStatus = async (newStatus) => {
    // 🚨 CRITICAL: Check for Admin ID
    if (!currentAdminId) {
        alert("Error: Admin user not authenticated. Please log in.");
        return;
    }
    
    if (newStatus === "banned" && !adminNotes.trim()) {
      alert(
        "Admin Notes are required when banning a student to document the reason."
      );
      return;
    }
    setLoading(true);

    // REFINEMENT: If unbanning, clear adminNotes or set a default message
    const finalNotes = newStatus === "active" 
        ? `Student unbanned by Admin (ID: ${currentAdminId}). Previous note: ${adminNotes}` 
        : adminNotes;

    const updatePayload = {
      status: newStatus,
      admin_notes: finalNotes, 
      last_handled_by: currentAdminId, // 🚨 Use real ID
    };

    const { error } = await supabase
      .from("students")
      .update(updatePayload)
      .eq("student_id", student.student_id);

    setLoading(false);
    if (!error) {
      onUpdate();
      onClose();
    } else {
      console.error(`updateStudentStatus (${newStatus}) error:`, error);
    }
  };

  const banStudent = () => updateStudentStatus("banned");
  const unbanStudent = () => updateStudentStatus("active");

  const verifyStudent = async () => {
    // 🚨 CRITICAL: Check for Admin ID
    if (!currentAdminId) {
        alert("Error: Admin user not authenticated. Please log in.");
        return;
    }

    setLoading(true);

    try {
      // 1. Update Students table
      const { error: studentError } = await supabase
        .from("students")
        .update({
          is_verified: true,
          status: "active",
          last_handled_by: currentAdminId, // 🚨 Use real ID
        })
        .eq("student_id", student.student_id);

      if (studentError) throw studentError;

      // 2. Update the latest verification request status for history
      if (verReq) {
        const { error: verReqError } = await supabase
          .from("verification_requests")
          .update({
            status: "approved",
            reviewed_at: new Date().toISOString(),
            handled_by: currentAdminId, // 🚨 Use real ID
          })
          .eq("id", verReq.id); // Use 'id' as per schema

        if (verReqError)
          console.warn(
            "Could not update verification request status:",
            verReqError
          );
      }

      onUpdate();
      onClose();
    } catch (error) {
      console.error("verifyStudent error:", error);
      alert("Failed to verify student. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const deleteStudent = async () => {
    // hard delete confirmation
    if (!confirm(`Delete ${student.name}? This action is permanent.`)) return;
    setLoading(true);
    const { error } = await supabase
      .from("students")
      .delete()
      .eq("student_id", student.student_id);

    setLoading(false);
    if (!error) {
      onUpdate();
      onClose();
    } else {
      console.error("deleteStudent error:", error);
      alert("Failed to delete student. Check console.");
    }
  };

  return (
        // ... rest of the JSX is correct and uses adminNotes correctly
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-xl rounded-lg shadow-lg p-6 overflow-auto max-h-[90vh]">
            <h2 className="text-xl font-bold mb-4">Student Details</h2>
    
            {/* Student Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-4 border-b pb-4">
              <div>
                <p>
                  <strong>Name:</strong> {student.name}
                </p>
                <p>
                  <strong>Email:</strong> {student.email}
                </p>
                <p>
                  <strong>Phone:</strong> {student.phone_number || "—"}
                </p>
                <p>
                  <strong>Major:</strong> {student.major || "—"}
                </p>
                <p>
                  <strong>Year Level:</strong> {student.year_level ?? "—"}
                </p>
              </div>
    
              <div>
                <p>
                  <strong>Verified:</strong>{" "}
                  {student.is_verified ? "✔ Verified" : "✖ Pending"}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className="capitalize">{student.status}</span>
                </p>
                <p>
                  <strong>Created:</strong>{" "}
                  {new Date(student.created_at).toLocaleString()}
                </p>
              </div>
            </div>
    
            {/* Accountability Details (NEW SECTION) */}
            <div className="mb-4 text-sm p-3 bg-gray-50 rounded">
              <h3 className="font-semibold text-gray-700 mb-1">
                Last Handled By:
              </h3>
              <p>
                <strong>Admin:</strong> {student.admin_users?.username || "—"}
              </p>
            </div>
    
            {/* General Admin Notes (NEW INPUT) */}
            <div className="mt-4">
              <h3 className="font-semibold mb-2">
                General Admin Notes (e.g., Ban Reason)
              </h3>
              <textarea
                className="w-full p-2 border rounded"
                rows={3}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Required for banning. For internal use only."
              />
            </div>
    
            {/* Verification Request (Display Fixes) */}
            <div className="mt-4 border-t pt-4">
              <h3 className="font-semibold">Latest Verification Request</h3>
              {verReq ? (
                <div className="mt-2 text-sm">
                  <p>
                    <strong>Request status:</strong> {verReq.status}
                  </p>
                  <p>
                    <strong>Submitted:</strong>{" "}
                    {new Date(verReq.created_at).toLocaleString()}
                  </p>
                  {verReq.reviewed_at && (
                    <p>
                      <strong>Reviewed:</strong>{" "}
                      {new Date(verReq.reviewed_at).toLocaleString()}
                    </p>
                  )}
                  <p className="mt-2">
                    <strong>Request Notes:</strong>
                  </p>
                  <div className="p-2 bg-gray-50 rounded">
                    {verReq.admin_notes || "—"}
                  </div>
    
                  {verReq.document_uris?.length > 0 && ( // Use document_uris as per schema
                    <>
                      <p className="mt-3">
                        <strong>ID images:</strong>
                      </p>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {verReq.document_uris.map((img, i) => (
                          // Use document_uris
                          <a key={i} href={img} target="_blank" rel="noreferrer">
                            <img
                              src={img}
                              alt={`id-${i}`}
                              className="w-28 h-20 object-cover rounded border"
                            />
                          </a>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <p className="text-sm mt-2 text-gray-600">
                  No verification request found.
                </p>
              )}
            </div>
    
            {/* Actions */}
            <div className="mt-6 grid grid-cols-1 gap-2 border-t pt-4">
              {!student.is_verified && (
                <button
                  onClick={verifyStudent}
                  disabled={loading}
                  className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
                >
                  {loading ? "Verifying..." : "Verify Student"}
                </button>
              )}
    
              {student.status !== "banned" ? (
                <button
                  onClick={banStudent}
                  disabled={loading}
                  className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
                >
                  {loading ? "Processing..." : "Ban Student"}
                </button>
              ) : (
                <button
                  onClick={unbanStudent}
                  disabled={loading}
                  className="w-full bg-yellow-500 text-white py-2 rounded hover:bg-yellow-600"
                >
                  {loading ? "Processing..." : "Unban Student"}
                </button>
              )}
    
              <button
                onClick={deleteStudent}
                disabled={loading}
                className="w-full bg-gray-200 text-black py-2 rounded hover:bg-gray-300"
              >
                {loading ? "Deleting..." : "Delete Student (permanent)"}
              </button>
    
              <button
                onClick={() => {
                  onClose();
                }}
                className="mt-2 w-full bg-white border border-gray-200 p-2 rounded hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
  );
}