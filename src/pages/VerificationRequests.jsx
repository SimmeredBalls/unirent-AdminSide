// src/pages/VerificationRequests.jsx
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import VerificationTable from "../components/verification/VerificationTable";
import VerificationModal from "../components/verification/VerificationModal";

export default function VerificationRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);

    // Select request rows + student info + handled_by admin info
    const { data, error } = await supabase
      .from("verification_requests")
      .select(
        `
        id,
        student_id,
        document_uris,
        status,
        admin_notes,
        created_at,
        reviewed_at,
        handled_by,
        students:student_id ( student_id, name, email, avatar_url, school_id_number, is_verified ),
        admin_users:handled_by ( admin_id, username )
      `
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("fetchVerificationRequests error:", error);
      setRequests([]);
    } else {
      setRequests(data || []);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Verification Requests</h1>

      {loading ? (
        <p>Loading verification requests...</p>
      ) : (
        <VerificationTable
          requests={requests}
          setSelectedRequest={setSelectedRequest}
        />
      )}

      {selectedRequest && (
        <VerificationModal
          request={selectedRequest}
          onClose={() => setSelectedRequest(null)}
          onUpdated={fetchRequests} // Keep using onUpdated
        />
      )}
    </div>
  );
}