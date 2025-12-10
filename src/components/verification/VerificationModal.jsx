import { useState, useContext, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { X } from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import Lightbox from "../Lightbox"; 

export default function VerificationModal({ request, onClose, onUpdated }) {
    // 1. Context & Derived Data
    const { admin } = useContext(AuthContext);
    const currentAdminId = admin?.admin_id;

    // Derived values for display/logic
    const isVerified = request.students?.is_verified;
    const requestStatus = request.status;

    // 2. State
    const [rejectReason, setRejectReason] = useState(request.admin_notes || "");
    const [schoolIdInput, setSchoolIdInput] = useState(request.students?.school_id_number || ""); 
    const [loading, setLoading] = useState(false);
    const [selectedImageUri, setSelectedImageUri] = useState(null); 

    // 💡 Escape Key Handler (Safety Net for Modal and Lightbox)
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                if (selectedImageUri) {
                    setSelectedImageUri(null);
                } else {
                    onClose();
                }
            }
        };

        document.addEventListener('keydown', handleKeyDown);

        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [selectedImageUri, onClose]);
    
    // 3. Guard Clause
    if (!request) return null;

    // 4. Handlers (place your existing handleApprove and handleReject functions here)
    const handleApprove = async () => { 
        // CRITICAL: Check for Admin ID
        if (!currentAdminId) {
            alert("Error: Admin user not authenticated. Cannot record approval.");
            return;
        }

        if (!schoolIdInput.trim()) {
            alert("Please enter the School ID Number before approving.");
            return;
        }

        setLoading(true);
        const handled_at = new Date().toISOString();

        try {
            // 1. Update the students table
            const { error: studentError } = await supabase
                .from("students")
                .update({
                    is_verified: true,
                    verification_level: 'verified',
                    school_id_number: schoolIdInput.trim(),
                    status: "active",
                    last_handled_by: currentAdminId,
                    notes: `Verified by Admin (ID: ${currentAdminId}). Request ID: ${request.id}`,
                    admin_notes: null,
                })
                .eq("student_id", request.student_id);

            if (studentError) throw studentError;

            // 2. Update the verification_requests table
            const { error: requestError } = await supabase
                .from("verification_requests")
                .update({
                    status: "approved",
                    handled_by: currentAdminId,
                    reviewed_at: handled_at,
                    admin_notes: null,
                })
                .eq("id", request.id);

            if (requestError) throw requestError;

            alert("Verification approved and student status updated!");
            onUpdated();
            onClose();
        } catch (error) {
            console.error("Error during approval process:", error);
            alert("Failed to approve and update student status. Check console.");
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        // CRITICAL: Check for Admin ID
        if (!currentAdminId) {
            alert("Error: Admin user not authenticated. Cannot record rejection.");
            return;
        }

        if (!rejectReason.trim()) {
            alert("Please provide a rejection reason.");
            return;
        }

        setLoading(true);
        const handled_at = new Date().toISOString();

        try {
            // 1. Update the students table upon REJECTION
            const { error: studentError } = await supabase
                .from("students")
                .update({
                    is_verified: false,
                    verification_level: 'rejected',
                    admin_notes: rejectReason,
                    last_handled_by: currentAdminId,
                })
                .eq("student_id", request.student_id);

            if (studentError) throw studentError;


            // 2. Update the verification_requests table
            const { error: requestError } = await supabase
                .from("verification_requests")
                .update({
                    status: "rejected",
                    handled_by: currentAdminId,
                    reviewed_at: handled_at,
                    admin_notes: rejectReason,
                })
                .eq("id", request.id);

            if (requestError) throw requestError;

            alert("Request rejected and student status updated!");
            onUpdated();
            onClose();
        } catch (error) {
            console.error("Error during rejection process:", error);
            alert("Failed to reject request. Check console.");
        } finally {
            setLoading(false);
        }
    };

    // 5. Render (JSX)
    return (
        <>
            {/* BACKDROP - Using 'bg-black/40' for standard dimmed gray effect */}
            <div 
                className="fixed inset-0 bg-black/40 flex items-center justify-center z-40" // ⬅️ Backdrop Fix for Opacity
                onClick={onClose}
            >
                {/* MODAL - Ensures scrolling and stops backdrop click when interacting with the content */}
                <div 
                    className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg relative overflow-auto max-h-[90vh]"
                    onClick={(e) => e.stopPropagation()} 
                >
                    {/* CLOSE BUTTON */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
                    >
                        <X size={22} />
                    </button>

                    <h2 className="text-xl font-semibold mb-4">Verification Request</h2>

                    {/* WARNING */}
                    {isVerified && (
                        <div className="mb-3 p-3 bg-green-100 text-green-800 rounded text-sm">
                            This student is already **Verified**. Review this request for
                            record-keeping only.
                        </div>
                    )}

                    {/* STUDENT INFO */}
                    <div className="mb-4">
                        <p>
                            <strong>Name:</strong>{" "}
                            {request.students?.name || request.student_full_name}
                        </p>
                        <p>
                            <strong>Student ID:</strong> {request.student_id}
                        </p>
                        <p>
                            <strong>School ID Number:</strong>{" "}
                            {request.students?.school_id_number || "—"}
                        </p>
                    </div>
                    
                    {/* SCHOOL ID INPUT FIELD */}
                    <div className="mb-4">
                        <label className="font-medium block mb-1" htmlFor="schoolIdInput">
                            School ID Number (Confirm/Input)
                        </label>
                        <input
                            id="schoolIdInput"
                            type="text"
                            placeholder="Enter verified School ID Number"
                            className="w-full border p-2 rounded"
                            value={schoolIdInput}
                            onChange={(e) => setSchoolIdInput(e.target.value)}
                            disabled={loading || isVerified || requestStatus !== "pending"}
                        />
                    </div>
                    
                    {/* IMAGE PREVIEW */}
                    <div className="mb-4">
                        <p className="font-medium mb-2">Submitted ID Image(s):</p>
                        {request.document_uris?.map((uri, index) => (
                            <img
                                key={index}
                                src={uri}
                                alt={`Verification Document ${index + 1}`}
                                className="w-full max-h-64 object-cover rounded-lg cursor-pointer border mb-2"
                                onClick={() => setSelectedImageUri(uri)}
                            />
                        ))}
                    </div>

                    {/* REJECTION FIELD */}
                    <div className="mb-4">
                        <label className="font-medium">
                            Admin Notes (Rejection Reason/Internal)
                        </label>
                        <textarea
                            placeholder="Enter reason for rejection..."
                            className="w-full border p-2 rounded mt-1"
                            rows={2}
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        ></textarea>
                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            onClick={handleReject}
                            disabled={loading || requestStatus !== "pending"}
                            className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:opacity-50"
                        >
                            {loading ? "Rejecting..." : "Reject"}
                        </button>

                        <button
                            onClick={handleApprove}
                            disabled={loading || isVerified || requestStatus !== "pending"}
                            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                        >
                            {loading ? "Approving..." : "Approve"}
                        </button>
                    </div>
                </div>
            </div>

            {/* LIGHTBOX FULLSCREEN VIEWER */}
            {selectedImageUri && (
                <Lightbox
                    mainSrc={selectedImageUri}
                    onCloseRequest={() => setSelectedImageUri(null)}
                />
            )}
        </>
    );
}