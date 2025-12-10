  import React, { useEffect, useState } from "react";
  import { supabase } from "../lib/supabase";
  import GadgetModal from "../components/gadgets/GadgetModal";
  import GadgetTable from "../components/gadgets/GadgetTable";

  export default function Gadgets() {
    const [gadgets, setGadgets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedGadget, setSelectedGadget] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
      fetchGadgets();
      // optionally set up realtime subscription later
    }, []);

    const fetchGadgets = async () => {
      setLoading(true);
      setError(null);

    const { data, error } = await supabase
      .from("gadgets")
      .select(`
        gadget_id,
        owner_id,
        title,
        description,
        category,
        price_per_day,
        quantity,
        images,
        status,
        removed_reason,
        created_at,
        updated_at,
        owner:owner_id ( name, email ),
        admin_users:handled_by ( username )
      `)
      .order("created_at", { ascending: false });


      if (error) {
        console.error("fetchGadgets error:", error);
        setError("Failed to load gadgets.");
        setGadgets([]);
      } else {
        // supabase returns owner as "owner" because of our alias in select
        setGadgets(data || []);
      }

      setLoading(false);
    };

    return (
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-semibold">Gadgets</h1>
        </div>

        {loading ? (
          <p>Loading gadgets...</p>
        ) : error ? (
          <div className="text-red-600">{error}</div>
        ) : (
          <GadgetTable gadgets={gadgets} setSelectedGadget={setSelectedGadget} />
        )}

        {selectedGadget && (
          <GadgetModal
            gadget={selectedGadget}
            onClose={() => setSelectedGadget(null)}
            onUpdate={fetchGadgets}
          />
        )}
      </div>
    );
  }
