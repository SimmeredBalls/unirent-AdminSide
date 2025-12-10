// src/pages/Dashboard.jsx (UPDATED)
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { Link } from "react-router-dom"; // Import Link for better usability

export default function Dashboard() {
  const [counts, setCounts] = useState({
    students: 0,
    gadgets: 0,
    rentals: 0,
    pendingVerifications: 0,
    unhandledReports: 0, // NEW
    pendingReviews: 0, // NEW
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCounts();
  }, []);

  const fetchCounts = async () => {
    setLoading(true);

    const [sRes, gRes, rRes, vRes, rpRes, rwRes] = await Promise.all([
      supabase.from("students").select("student_id", { count: "exact" }),
      supabase.from("gadgets").select("gadget_id", { count: "exact" }),
      supabase.from("rentals").select("rental_id", { count: "exact" }),
      supabase.from("verification_requests").select("id", { count: "exact" }).eq("status", "pending"),
      // NEW: Unhandled Reports (Assuming a status field exists, e.g., 'open')
      supabase.from("reports").select("id", { count: "exact" }).eq("status", "open"),
      // NEW: Pending Reviews (Assuming a status field exists, e.g., 'pending')
      supabase.from("reviews").select("id", { count: "exact" }).eq("status", "pending"),
    ]);

    setCounts({
      students: sRes.count || 0,
      gadgets: gRes.count || 0,
      rentals: rRes.count || 0,
      pendingVerifications: vRes.count || 0,
      unhandledReports: rpRes.count || 0, // NEW
      pendingReviews: rwRes.count || 0, // NEW
    });

    setLoading(false);
  };

  const StatCard = ({ label, count, to, badgeColor = "bg-blue-500" }) => (
    <Link
      to={to}
      className="bg-white p-6 rounded shadow hover:shadow-lg transition flex justify-between items-center"
    >
      <span className="text-gray-600 font-medium">{label}</span>
      <span className={`text-xl font-bold text-white px-3 py-1 rounded ${badgeColor}`}>
        {count}
      </span>
    </Link>
  );

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard 👋</h2>

      {loading ? (
        <p>Loading counts...</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <StatCard label="Total Students" count={counts.students} to="/students" badgeColor="bg-blue-600" />
          <StatCard label="Total Gadgets" count={counts.gadgets} to="/gadgets" badgeColor="bg-teal-600" />
          <StatCard label="Total Rentals" count={counts.rentals} to="/rentals" badgeColor="bg-indigo-600" />

          {/* High Priority */}
          <StatCard label="Pending Verifications" count={counts.pendingVerifications} to="/verification" badgeColor="bg-yellow-500" />
          <StatCard label="Unhandled Reports" count={counts.unhandledReports} to="/reports" badgeColor="bg-red-600" />
          <StatCard label="Pending Reviews" count={counts.pendingReviews} to="/reviews" badgeColor="bg-pink-600" />
        </div>
      )}
    </div>
  );
}