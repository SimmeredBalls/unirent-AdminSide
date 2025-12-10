import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ReportsTable from "../components/reports/ReportsTable";
import ReportModal from "../components/reports/ReportModal";

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("reports")
      .select(`
        *,
        reporter:students!reports_reporter_id_fkey ( student_id, name, email ),
        reported_user:students!reports_reported_user_id_fkey ( student_id, name, email ),
        gadgets ( gadget_id, title, images ),
        rentals ( rental_id, start_date, end_date ),
        admin_users:handled_by ( admin_id, username )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error(error);
      setReports([]);
    } else {
      setReports(data || []);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Reports Management</h1>

      {loading ? (
        <p>Loading reports...</p>
      ) : (
        <ReportsTable reports={reports} setSelectedReport={setSelectedReport} />
      )}

      {selectedReport && (
        <ReportModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
          onUpdated={fetchReports}
        />
      )}
    </div>
  );
}
