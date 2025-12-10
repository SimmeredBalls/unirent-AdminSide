// pages/Rentals.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import RentalsTable from "../components/rentals/RentalsTable";
import RentalModal from "../components/rentals/RentalModal";

export default function Rentals() {
  // 1. State
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRental, setSelectedRental] = useState(null);

  // 2. Data Fetching / Handlers
  const fetchRentals = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("rentals")
      .select(`
        *,
        gadgets ( gadget_id, title, price_per_day ),
        renter:students!rentals_renter_id_fkey ( student_id, name, email ),
        owner:students!rentals_owner_id_fkey ( student_id, name, email ),
        admin_users:handled_by ( username ) 
      `) // Ensure there are NO comments inside these backticks
      .order("created_at", { ascending: false });

    if (error) {
      console.error("fetchRentals error:", error);
      setRentals([]);
    } else {
      setRentals(data || []);
    }

    setLoading(false);
  };

  // 3. Effects
  useEffect(() => {
    fetchRentals();
  }, []);

  // 4. Render
  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Rentals</h1>

      {loading ? (
        <p>Loading rentals...</p>
      ) : (
        <RentalsTable rentals={rentals} setSelectedRental={setSelectedRental} />
      )}

      {selectedRental && (
        <RentalModal
          rental={selectedRental}
          onClose={() => setSelectedRental(null)}
          onDelete={() => {
            fetchRentals();
            setSelectedRental(null);
          }}
        />
      )}
    </div>
  );
}