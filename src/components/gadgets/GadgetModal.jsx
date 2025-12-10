import React, { useState, useContext } from "react"; // 🚨 IMPORT useContext
import { supabase } from "../../lib/supabase";
import { AuthContext } from "../../context/AuthContext"; // 🚨 IMPORT AuthContext

export default function GadgetModal({ gadget, onClose, onUpdate }) {
  // 🚨 Get the admin object from context
  const { admin } = useContext(AuthContext); 
  const currentAdminId = admin?.admin_id; 

  const [loading, setLoading] = useState(false);
  const [removeReason, setRemoveReason] = useState("");

  const updateStatus = async (values) => {
    // 🚨 Critical Check: Ensure a real Admin is logged in for moderation
    if (!currentAdminId) {
        alert("Error: Admin user not authenticated. Please log in.");
        return;
    }

    try {
      setLoading(true);

      const { error } = await supabase
        .from("gadgets")
        .update({
          ...values,
          updated_at: new Date().toISOString(),
          // 🚨 Record the Admin ID who handled this action
          handled_by: currentAdminId,
        })
        .eq("gadget_id", gadget.gadget_id);

      if (error) throw error;
      await onUpdate?.();
      onClose?.();
    } catch (err) {
      console.error("Failed to update gadget:", err);
      alert("Failed to update gadget. Check console.");
    } finally {
      setLoading(false);
    }
  };

  const removeGadget = () => {
    if (!removeReason.trim()) {
      alert("Please provide a removal reason.");
      return;
    }

    if (
      !confirm(
        "Are you sure you want to REMOVE this gadget?\nThis action marks it as removed."
      )
    )
      return;

    updateStatus({
      status: "removed",
      removed_reason: removeReason,
    });
  };
  
  // NOTE: You'll need to update the `fetchGadgets` query to include `handled_by`
  const lastAdminUsername = gadget.admin_users?.username; 

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-xl rounded-lg shadow-lg p-6 max-h-[90vh] overflow-auto">
        <h2 className="text-lg font-semibold mb-4">Gadget Details</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Title:</strong> {gadget.title}</p>
            <p><strong>Description:</strong> {gadget.description || "—"}</p>
            <p><strong>Category:</strong> {gadget.category || "—"}</p>
            <p><strong>Price/Day:</strong> ₱{gadget.price_per_day}</p>
            {/* 🚨 Display the new quantity field */}
            <p><strong>Total Quantity:</strong> {gadget.quantity}</p> 
          </div>

          <div>
            <p><strong>Owner:</strong> {gadget.owner?.name || "—"}</p>
            <p className="text-xs text-gray-500">{gadget.owner?.email || "—"}</p>
            
            <p className="mt-2">
              <strong>Status:</strong>{" "}
              <span className="capitalize font-semibold">{gadget.status}</span>
            </p>
            
            {/* Display Admin Accountability */}
            {lastAdminUsername && (
                <p className="mt-2 text-xs text-gray-600">
                    <strong>Last Handled By:</strong> {lastAdminUsername}
                </p>
            )}

            {gadget.removed_reason && (
              <p className="mt-2 text-xs text-red-600">
                <strong>Removal Reason:</strong> {gadget.removed_reason}
              </p>
            )}
          </div>
        </div>

        {/* IMAGES (No changes needed here) */}
        {/* ... (image rendering logic) ... */}

        {gadget.images?.length ? (
          <div className="mt-4">
            <strong>Images</strong>
            <div className="mt-2 flex gap-2 flex-wrap">
              {gadget.images.map((img, i) => (
                <a key={i} href={img} target="_blank" rel="noreferrer">
                  <img src={img} className="w-28 h-20 rounded border object-cover" alt={`Gadget image ${i + 1}`}/>
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="mt-4 text-sm text-gray-500">
            No images uploaded.
          </div>
        )}
        
        {/* ADMIN ACTIONS (No functional changes, only accountability added above) */}
        <div className="mt-6 flex flex-col gap-2">

          {gadget.status === "available" && (
            <button
              disabled={loading}
              onClick={() =>
                updateStatus({ status: "unavailable" })
              }
              className="w-full bg-yellow-600 text-white py-2 rounded hover:bg-yellow-700 transition"
            >
              Mark Unavailable
            </button>
          )}

          {gadget.status === "unavailable" && (
            <button
              disabled={loading}
              onClick={() =>
                updateStatus({ status: "available", removed_reason: null }) // Clear reason when re-enabling
              }
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700 transition"
            >
              Mark Available
            </button>
          )}

          {/* REMOVE WITH REASON */}
          {gadget.status !== "removed" && (
            <div className="flex flex-col gap-2 mt-2">
              <textarea
                placeholder="Removal reason…"
                className="border rounded p-2 text-sm"
                value={removeReason}
                onChange={(e) => setRemoveReason(e.target.value)}
              />
              <button
                disabled={loading}
                onClick={removeGadget}
                className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700 transition"
              >
                Remove Gadget
              </button>
            </div>
          )}

          <button
            onClick={onClose}
            className="mt-2 w-full bg-gray-100 border py-2 rounded hover:bg-gray-200"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}