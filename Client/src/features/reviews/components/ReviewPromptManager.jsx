import { useEffect, useState } from "react";
import useAuth from "../../../hooks/useAuth";
import { getMyBookings } from "../../../services/booking.service";
import {
  getMyReviews,
  markReviewDismissed,
  readDismissedReviewIds,
} from "../../../services/review.service";
import ReviewModal from "./ReviewModal";

export default function ReviewPromptManager() {
  const { user, isAuthenticated, loading } = useAuth();
  const [eligibleBooking, setEligibleBooking] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (loading || !isAuthenticated || user?.role === "admin") return;

    const controller = new AbortController();

    Promise.all([
      getMyBookings({ status: "completed", page: 1, limit: 15 }, controller.signal),
      getMyReviews(controller.signal),
    ])
      .then(([bookingsRes, reviews]) => {
        if (controller.signal.aborted) return;

        const completedBookings = Array.isArray(bookingsRes?.bookings)
          ? bookingsRes.bookings
          : [];
        if (completedBookings.length === 0) return;

        const reviewedIds = new Set(
          (reviews || []).map((r) => String(r.booking?._id || r.booking))
        );
        const dismissedIds = new Set(readDismissedReviewIds().map(String));

        const nextEligible = completedBookings.find(
          (b) =>
            b.status === "completed" &&
            !reviewedIds.has(String(b._id)) &&
            !dismissedIds.has(String(b._id))
        );

        if (nextEligible) {
          setEligibleBooking(nextEligible);
          setOpen(true);
        }
      })
      .catch(() => {
        // Silently skip auto-prompt on transient network errors
      });

    return () => controller.abort();
  }, [loading, isAuthenticated, user?.role]);

  if (!eligibleBooking) return null;

  return (
    <ReviewModal
      isOpen={open}
      booking={eligibleBooking}
      onClose={() => {
        setOpen(false);
        setEligibleBooking(null);
      }}
      onDismissLater={(id) => {
        markReviewDismissed(id);
        setOpen(false);
        setEligibleBooking(null);
      }}
      onSubmitted={() => {
        markReviewDismissed(eligibleBooking._id);
      }}
    />
  );
}
