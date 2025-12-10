// components/payments/PaymentModal.jsx
import { supabase } from "../../lib/supabase";
import { useState, useContext } from "react"; // 🚨 Import useContext
import { AuthContext } from "../../context/AuthContext";

export default function PaymentModal({ payment, onClose, onDelete }) {
  const { admin } = useContext(AuthContext); // 🚨 Get admin from context
  const currentAdminId = admin?.admin_id; // Get the actual Admin ID

  const [loading, setLoading] = useState(false);

  // NEW: Function to handle status update
  const updateStatus = async (newStatus) => {
    // 🚨 Authentication Check
    if (!currentAdminId) {
      alert("Error: Admin user not authenticated. Cannot record moderation action.");
      return;
    }
    
    if (
      !confirm(
        `Are you sure you want to manually mark this payment as ${newStatus}?`
      )
    )
      return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from("payments")
        .update({
          status: newStatus,
          // 🚨 FIX: Use the actual logged-in Admin ID
          handled_by: currentAdminId, 
        })
        .eq("payment_id", payment.payment_id);

      if (error) throw error;
      onDelete(); // Refresh list and close modal
    } catch (err) {
      console.error("Failed to update payment status:", err);
      alert(`Failed to mark payment as ${newStatus}. Check console.`);
    } finally {
      setLoading(false);
    }
  };

  const deletePayment = async () => {
    // For deleting payments, we don't necessarily need to set handled_by as it's a hard delete.
    if (!confirm("Delete this payment?")) return;
    setLoading(true);

    const { error } = await supabase
      .from("payments")
      .delete()
      .eq("payment_id", payment.payment_id);

    setLoading(false);

    if (error) {
      console.error("deletePayment error:", error);
      alert("Failed to delete payment.");
      return;
    }

    onDelete();
  };
  
  // Note: We'll assume the payment data includes admin_users for display
  const adminUsername = payment.admin_users?.username;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
      <div className="bg-white w-full max-w-xl rounded-lg shadow-lg p-6 overflow-auto max-h-[90vh]">
        <h2 className="text-xl font-bold mb-4">Payment Details</h2>

        <div className="text-sm space-y-4">
          {/* Payment info */}
          <div className="bg-gray-50 p-3 rounded">
            <p>
              <strong>Amount:</strong> ₱{payment.amount}
            </p>
            <p>
              <strong>Method:</strong> {payment.method}
            </p>
            <p>
              <strong>Status:</strong> {payment.status}
            </p>
            <p>
              <strong>Transaction Ref:</strong>{" "}
              {payment.transaction_reference || "None"}
            </p>
            {/* 🚨 Display Admin Accountability */}
            {adminUsername && (
                <p className="mt-2 text-xs text-gray-600">
                    <strong>Last Handled By:</strong> {adminUsername}
                </p>
            )}
          </div>

          {/* Proof Images */}
          {payment.proof_images?.length > 0 && (
            <div>
              <p className="font-semibold mb-2">Proof of Payment</p>
              <div className="grid grid-cols-2 gap-3">
                {payment.proof_images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`Proof of payment ${idx + 1}`}
                    className="rounded border object-cover w-full h-32"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Rental Details */}
          <div>
            <h3 className="font-semibold mb-2">Rental Info</h3>
            <div className="bg-gray-50 p-3 rounded space-y-1">
              <p>
                <strong>Gadget:</strong> {payment.rentals?.gadgets?.title}
              </p>
              <p>
                <strong>Renter:</strong> {payment.rentals?.renter?.name}
              </p>
              <p>
                <strong>Email:</strong> {payment.rentals?.renter?.email}
              </p>
              <p>
                <strong>Period:</strong>
                {new Date(payment.rentals?.start_date).toLocaleDateString()} →
                {new Date(payment.rentals?.end_date).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {/* NEW ADMIN ACTION BUTTONS: Only show if the payment is not finalized */}
          {payment.status !== "paid" && (
            <button
              onClick={() => updateStatus("paid")}
              disabled={loading}
              className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700"
            >
              {loading ? "Updating..." : "Manually Mark Paid"}
            </button>
          )}

          {payment.status !== "failed" && (
            <button
              onClick={() => updateStatus("failed")}
              disabled={loading}
              className="w-full bg-yellow-600 text-white py-2 rounded hover:bg-yellow-700"
            >
              {loading ? "Updating..." : "Manually Mark Failed"}
            </button>
          )}

          <button
            onClick={deletePayment}
            disabled={loading}
            className="w-full bg-red-600 text-white py-2 rounded hover:bg-red-700"
          >
            {loading ? "Deleting..." : "Delete Payment (Extreme Action)"}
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