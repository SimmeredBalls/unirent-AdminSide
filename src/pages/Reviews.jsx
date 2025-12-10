import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import ReviewsTable from "../components/reviews/ReviewsTable";
import ReviewModal from "../components/reviews/ReviewModal";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [selectedReview, setSelectedReview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("reviews")
      .select(`
        *,
        gadgets ( gadget_id, title, images ),
        students:reviewer_id ( student_id, name, email ),
        admin_users:handled_by ( admin_id, username )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("fetchReviews error:", error);
      setReviews([]);
    } else {
      setReviews(data);
    }

    setLoading(false);
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Reviews</h1>

      {loading ? (
        <p>Loading reviews...</p>
      ) : (
        <ReviewsTable reviews={reviews} setSelectedReview={setSelectedReview} />
      )}

      {selectedReview && (
        <ReviewModal
          review={selectedReview}
          onClose={() => setSelectedReview(null)}
          onDelete={() => {
            // onDelete now triggers both closing the modal and refreshing the list
            setSelectedReview(null);
            fetchReviews();
          }}
        />
      )}
    </div>
  );
}