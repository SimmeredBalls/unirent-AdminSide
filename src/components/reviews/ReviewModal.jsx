// components/reviews/ReviewModal.jsx
import { useState, useContext } from "react";
import { supabase } from "../../lib/supabase";
import { AuthContext } from "../../context/AuthContext";

export default function ReviewModal({ review, onClose, onDelete }) {
    // 1. Context & Derived Data
    const { admin } = useContext(AuthContext);
    const currentAdminId = admin?.admin_id;
    const adminUsername = review.admin_users?.username;

    // 2. State
    const [loading, setLoading] = useState(false);
    const [currentStatus, setCurrentStatus] = useState(review.status);
    const [adminNotes, setAdminNotes] = useState(review.admin_notes || "");

    // 3. Handlers
    
    // Function to handle moderation action (Hide/Show)
    const updateReviewStatus = async (newStatus) => {
        if (!currentAdminId) {
            alert("Error: Admin user not authenticated. Cannot record moderation action.");
            return;
        }
        if (!adminNotes.trim()) {
            alert("Please provide Admin Notes explaining the status change.");
            return;
        }

        if (!confirm(`Are you sure you want to change the status to '${newStatus}'?`)) return;

        setLoading(true);
        try {
            const { error } = await supabase
                .from("reviews")
                .update({
                    status: newStatus,
                    admin_notes: adminNotes,
                    handled_by: currentAdminId, // Accountability
                })
                .eq("review_id", review.review_id);

            if (error) throw error;
            setCurrentStatus(newStatus); // Update local state
            onDelete?.(); // Refresh list (and possibly close modal)
        } catch (err) {
            console.error("Failed to update review status:", err);
            alert("Failed to update review status. Check console.");
        } finally {
            setLoading(false);
        }
    };

    // The deleteReview function remains a hard delete (Extreme Action)
    const deleteReview = async () => {
        if (!confirm("Delete this review permanently? (Extreme Action)")) return;

        setLoading(true);
        const { error } = await supabase
            .from("reviews")
            .delete()
            .eq("review_id", review.review_id);

        setLoading(false);

        if (error) {
            console.error(error);
            alert("Failed to delete review.");
            return;
        }

        onDelete?.();
    };

    // 4. Render (JSX)
    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
            <div className="bg-white w-full max-w-lg rounded-lg shadow-lg p-6 overflow-auto max-h-[90vh]">
                <h2 className="text-xl font-bold mb-4">Review Details</h2>

                {/* Status and Accountability */}
                <div className="text-sm bg-gray-50 p-3 rounded mb-4 border">
                    <p className="mb-1">
                        <strong>Current Status:</strong>
                        <span className={`capitalize font-semibold ml-2 px-2 py-1 rounded text-xs ${currentStatus === 'visible' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                            {currentStatus}
                        </span>
                    </p>
                    <p>
                        <strong>Last Handled By:</strong>
                        <span className="text-gray-600 ml-1">{adminUsername || "N/A"}</span>
                    </p>
                </div>


                <p><strong>Gadget:</strong> {review.gadgets?.title}</p>
                <p><strong>Reviewer:</strong> {review.students?.name}</p>

                <div className="mt-3">
                    <p className="font-semibold">Rating:</p>
                    <p>⭐ {review.rating}</p>
                </div>

                <div className="mt-3">
                    <p className="font-semibold">Comment:</p>
                    <p className="text-gray-700 italic border-l-2 pl-2 mt-1">{review.comment || "(No comment)"}</p>
                </div>

                {/* Images */}
                {review.images?.length > 0 && (
                    <div className="mt-4">
                        <p className="font-semibold">Images:</p>
                        <div className="flex gap-3 flex-wrap mt-2">
                            {review.images.map((img) => (
                                <img
                                    key={img}
                                    src={img}
                                    alt="review"
                                    className="w-20 h-20 object-cover rounded border"
                                />
                            ))}
                        </div>
                    </div>
                )}

                {/* ADMIN ACTIONS SECTION */}
                <div className="mt-6 border-t pt-4">
                    <h3 className="font-bold mb-2">Admin Moderation</h3>

                    <label className="text-sm font-medium block mb-1">Admin Notes (Required for action)</label>
                    <textarea
                        className="w-full p-2 border rounded text-sm mb-4"
                        rows={3}
                        placeholder="Document why you are taking action (e.g., 'Hiding due to offensive language', 'Restoring as dispute resolved')"
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                    />

                    {/* Toggle Visibility */}
                    {currentStatus === 'visible' ? (
                        <button
                            onClick={() => updateReviewStatus('hidden')}
                            disabled={loading || !adminNotes.trim()}
                            className="w-full bg-red-500 text-white py-2 rounded hover:bg-red-600 mb-2 disabled:bg-red-300"
                        >
                            {loading ? "Hiding..." : "Hide Review (Moderated)"}
                        </button>
                    ) : (
                        <button
                            onClick={() => updateReviewStatus('visible')}
                            disabled={loading || !adminNotes.trim()}
                            className="w-full bg-green-500 text-white py-2 rounded hover:bg-green-600 mb-2 disabled:bg-green-300"
                        >
                            {loading ? "Restoring..." : "Make Review Visible"}
                        </button>
                    )}

                    <button
                        onClick={deleteReview}
                        disabled={loading}
                        className="w-full bg-red-800 text-white py-2 rounded hover:bg-red-900 mt-3"
                    >
                        {loading ? "Deleting..." : "Delete Review (Extreme Action)"}
                    </button>
                </div>
                {/* END ADMIN ACTIONS SECTION */}

                <div className="mt-4 grid grid-cols-1">
                    <button
                        onClick={onClose}
                        className="w-full bg-gray-200 py-2 rounded hover:bg-gray-300"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}