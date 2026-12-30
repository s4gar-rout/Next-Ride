import api from "../lib/api";

export const REVIEW_EXPERIENCE_TAGS = [
  "Professional driver",
  "Clean vehicle",
  "Comfortable ride",
  "On-time pickup",
];

export const submitReview = async (payload) => {
  const response = await api.post("/reviews", payload);
  return response.data?.data?.review;
};

export const getMyReviews = async (signal) => {
  const response = await api.get("/reviews/my", { signal });
  return response.data?.data?.reviews || [];
};

export const getPublicReviews = async (params = {}, signal) => {
  const response = await api.get("/reviews/public", { params, signal });
  return response.data?.data || { reviews: [], summary: { totalReviews: 0, averageRating: 0 } };
};

export const getAdminReviews = async (params = {}, signal) => {
  const response = await api.get("/reviews/admin", { params, signal });
  return response.data?.data || { reviews: [], stats: {}, pagination: {} };
};

const DISMISSED_STORAGE_KEY = "nextrides-dismissed-reviews";

export function readDismissedReviewIds() {
  try {
    const raw = localStorage.getItem(DISMISSED_STORAGE_KEY);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function markReviewDismissed(bookingId) {
  if (!bookingId) return;
  try {
    const existing = readDismissedReviewIds();
    if (!existing.includes(bookingId)) {
      localStorage.setItem(
        DISMISSED_STORAGE_KEY,
        JSON.stringify([...existing, bookingId])
      );
    }
  } catch {
    // Ignore storage access errors
  }
}

export const moderateReview = async (id, status) => {
  const response = await api.patch(`/reviews/admin/${id}`, { status });
  return response.data?.data?.review;
};
