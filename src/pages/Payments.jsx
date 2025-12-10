import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import PaymentsTable from "../components/payments/PaymentsTable";
import PaymentModal from "../components/payments/PaymentModal";

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    setLoading(true);

      const { data, error } = await supabase
      .from("payments")
      .select(`
        *,
        admin_users:handled_by ( username ), 
        rentals (
          rental_id,
          end_date,
          total_price,
          renter:students!rentals_renter_id_fkey (student_id, name, email),
          owner:students!rentals_owner_id_fkey (student_id, name, email),
          gadgets ( gadget_id, title )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("fetchPayments error:", error);
      setPayments([]);
    } else {
      setPayments(data);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Payments</h1>

      {loading ? (
        <p>Loading payments...</p>
      ) : (
        <PaymentsTable payments={payments} setSelectedPayment={setSelectedPayment} />
      )}

      {selectedPayment && (
        <PaymentModal
          payment={selectedPayment}
          onClose={() => setSelectedPayment(null)}
          onDelete={() => {
            setSelectedPayment(null);
            fetchPayments();
          }}
        />
      )}
    </div>
  );
}
