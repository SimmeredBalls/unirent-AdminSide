import React, { useState, useContext } from "react";
import { supabase } from "../../lib/supabase";
import { AuthContext } from "../../context/AuthContext"; // Import your AuthContext

export default function RentalModal({ rental, onClose, onUpdate }) {
  // 🚨 Get the admin object from context
  const { admin } = useContext(AuthContext); 
  
  const [loading, setLoading] = useState(false);
  const [cancellationReason, setCancellationReason] = useState(rental.cancellation_reason || "");
  const [currentStatus, setCurrentStatus] = useState(rental.status);
  
  // Get the Admin ID from the context. It will be null if not logged in or not an admin.
  const currentAdminId = admin?.admin_id; 
  
  // Destructure the associated user data for easy access
  const renterName = rental.renter?.name || 'N/A';
  const ownerName = rental.owner?.name || 'N/A';
  const gadgetTitle = rental.gadgets?.title || 'N/A';
  // Note: We assume the fetchRentals query is updated to include admin_users data
  const adminUsername = rental.admin_users?.username; 

  // Function to handle administrative cancellation
  const handleAdminCancellation = async () => {
    // 🚨 Critical Check: Ensure a real Admin is logged in
    if (!currentAdminId) {
        alert("Error: Admin user not authenticated or profile not loaded. Please log in.");
        return;
    }
    
    if (currentStatus === 'cancelled') {
      alert("This rental is already cancelled.");
      return;
    }

    if (!cancellationReason.trim()) {
      alert("Please provide a cancellation reason before proceeding.");
      return;
    }

    if (
      !confirm(
        `Are you sure you want to CANCEL this rental (${rental.rental_id.substring(0, 8)})? This action is usually irreversible.`
      )
    )
      return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("rentals")
        .update({
          status: "cancelled", // Admin sets status to cancelled
          cancellation_reason: cancellationReason,
          // 🚨 Use the actual logged-in Admin ID
          handled_by: currentAdminId, 
        })
        .eq("rental_id", rental.rental_id);

      if (error) throw error;
      
      setCurrentStatus('cancelled'); // Update local state
      onUpdate?.(); // Trigger data refresh in parent component
    } catch (err) {
      console.error("Failed to cancel rental:", err);
      alert(`Failed to cancel rental. Check console.`);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'text-blue-600 bg-blue-100';
      case 'ongoing':
        return 'text-green-600 bg-green-100';
      case 'completed':
        return 'text-gray-600 bg-gray-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      case 'pending':
      default:
        return 'text-yellow-600 bg-yellow-100';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-xl rounded-lg shadow-2xl p-6 max-h-[90vh] overflow-auto">
        <h2 className="text-2xl font-bold mb-4 border-b pb-2">Rental Transaction #{rental.rental_id.substring(0, 8)}</h2>

        {/* --- Rental Summary --- */}
        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
          <p className="col-span-2">
            <strong>Status:</strong>
            <span className={`font-semibold capitalize px-3 py-1 rounded-full ml-2 ${getStatusColor(currentStatus)}`}>
              {currentStatus}
            </span>
          </p>
          
          <p>
            <strong>Gadget:</strong> {gadgetTitle}
            <span className="text-xs text-gray-500 block">
              @₱{rental.gadgets?.price_per_day}/day
            </span>
          </p>
          
          <p>
            {/* Display the new quantity_rented field */}
            <strong>Quantity Rented:</strong> 
            <span className="font-bold text-base ml-1">{rental.quantity_rented} unit(s)</span>
          </p>
          
          <p><strong>Renter:</strong> {renterName}</p>
          <p><strong>Owner:</strong> {ownerName}</p>
          
          <p><strong>Start Date:</strong> {new Date(rental.start_date).toLocaleDateString()}</p>
          <p><strong>End Date:</strong> {new Date(rental.end_date).toLocaleDateString()}</p>
          
          <p className="col-span-2 text-xl font-bold text-gray-800">
            Total Price: <span className="text-green-600">₱{rental.total_price}</span>
          </p>
        </div>

        {/* --- Admin Moderation Section (Cancellation) --- */}
        <div className="mt-6 border-t pt-4">
          <h3 className="text-lg font-bold mb-3">Admin Intervention (Moderation)</h3>
          
          {adminUsername && (
            <p className="text-sm text-gray-600 mb-3">
              <strong>Last Handled By:</strong> {adminUsername}
            </p>
          )}

          {currentStatus === 'cancelled' && (
            <div className="p-3 bg-red-50 border border-red-200 rounded mb-4">
              <p className="font-bold text-red-700">Cancellation Reason:</p>
              <p className="text-sm text-red-600 italic">{rental.cancellation_reason || "Reason not provided."}</p>
            </div>
          )}

          {/* Only allow cancellation if not already completed or cancelled */}
          {currentStatus !== 'completed' && currentStatus !== 'cancelled' && (
            <>
              <label htmlFor="cancel-reason" className="text-sm font-medium block mb-1">
                Reason for Admin Cancellation (Required)
              </label>
              <textarea
                id="cancel-reason"
                className="w-full p-2 border rounded text-sm"
                rows={3}
                placeholder="E.g., Dispute resolution, fraudulent activity, unresponsiveness, etc."
                value={cancellationReason}
                onChange={(e) => setCancellationReason(e.target.value)}
              />

              <button
                onClick={handleAdminCancellation}
                disabled={loading || !cancellationReason.trim()}
                className={`w-full mt-3 py-2 rounded text-white font-semibold transition ${
                  loading || !cancellationReason.trim()
                    ? 'bg-red-400 cursor-not-allowed'
                    : 'bg-red-600 hover:bg-red-700'
                }`}
              >
                {loading ? "Processing Cancellation..." : "Admin: Force Cancel Rental"}
              </button>
            </>
          )}
        </div>
        {/* End Admin Moderation Section */}

        {/* --- Close Button --- */}
        <div className="mt-6 border-t pt-4">
          <button
            onClick={onClose}
            className="w-full bg-gray-200 py-2 rounded hover:bg-gray-300 font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}