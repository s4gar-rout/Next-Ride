import { useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiCheck,
  FiRefreshCw,
  FiStar,
  FiX,
} from "react-icons/fi";
import Loader from "../../../components/Loader";
import notify from "../../../lib/notify";
import {
  getAdminReviews,
  moderateReview,
} from "../../../services/review.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";

const STATUS_TABS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
];

const BADGE_STYLES = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  approved: "bg-emerald-100 text-emerald-800 border-emerald-200",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
};

export default function AdminReviews() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    loadedKey: "",
    reviews: [],
    stats: { totalReviews: 0, averageRating: 0, pending: 0, approved: 0, rejected: 0 },
    error: "",
  });
  const [updatingId, setUpdatingId] = useState("");

  const currentKey = `${statusFilter}:${reloadKey}`;

  useEffect(() => {
    const controller = new AbortController();

    getAdminReviews({ status: statusFilter, page: 1, limit: 30 }, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setState({
          loadedKey: currentKey,
          reviews: Array.isArray(data?.reviews) ? data.reviews : [],
          stats: data?.stats || {
            totalReviews: 0,
            averageRating: 0,
            pending: 0,
            approved: 0,
            rejected: 0,
          },
          error: "",
        });
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setState((prev) => ({
          ...prev,
          loadedKey: currentKey,
          error: err?.message || "Unable to load customer reviews.",
        }));
      });

    return () => controller.abort();
  }, [currentKey, statusFilter]);

  const loading = state.loadedKey !== currentKey;

  const handleModerate = async (reviewId, nextStatus) => {
    if (updatingId) return;
    setUpdatingId(reviewId);
    try {
      await moderateReview(reviewId, nextStatus);
      notify.success(`Review ${nextStatus}.`);
      setReloadKey((k) => k + 1);
    } catch (err) {
      notify.error(err?.message || "Unable to update review status.");
    } finally {
      setUpdatingId("");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[#082052] sm:text-3xl">
          Customer Reviews
        </h1>
        <p className="mt-1 text-sm text-[#082052]/65">
          Moderate post-ride ratings and reviews. Only approved reviews appear publicly.
        </p>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#082052]/60">
            Average Rating
          </p>
          <p className="mt-2 flex items-center gap-2 text-3xl font-extrabold text-[#082052]">
            {state.stats.averageRating || 0}
            <FiStar size={20} className="fill-amber-400 text-amber-500" />
          </p>
        </div>

        <div className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#082052]/60">
            Total Reviews
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#082052]">
            {state.stats.totalReviews ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#082052]/60">
            Pending Review
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#082052]">
            {state.stats.pending ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#082052]/60">
            Approved Public
          </p>
          <p className="mt-2 text-3xl font-extrabold text-[#082052]">
            {state.stats.approved ?? 0}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`h-10 rounded-xl border px-4 text-xs font-bold tracking-wide transition-colors ${
                active
                  ? "border-[#082052] bg-[#082052] text-white"
                  : "border-[#082052]/15 bg-white text-[#082052]/70 hover:bg-[#F8F0E5]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center rounded-2xl border border-[#082052]/10 bg-white p-8 text-[#082052]">
          <Loader size="medium" label="Loading customer reviews" />
        </div>
      ) : state.error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          <FiAlertCircle size={24} className="mx-auto mb-2" />
          <p>{state.error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#082052] px-4 py-2 text-xs font-bold text-white"
          >
            <FiRefreshCw size={13} /> Retry
          </button>
        </div>
      ) : state.reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#082052]/10 bg-white p-10 text-center text-sm text-[#082052]/65">
          No {statusFilter === "all" ? "" : statusFilter} reviews found.
        </div>
      ) : (
        <div className="space-y-4">
          {state.reviews.map((rev) => {
            const isUpdating = updatingId === rev._id;
            return (
              <article
                key={rev._id}
                className="rounded-2xl border border-[#082052]/10 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-[#082052]">
                        {rev.user?.name || "Customer"}
                      </h2>
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                          BADGE_STYLES[rev.status] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {rev.status}
                      </span>
                    </div>

                    <p className="mt-0.5 text-xs text-[#082052]/60">
                      {rev.user?.email}
                      {rev.car ? ` · ${rev.car.brand} ${rev.car.model}` : ""}
                      {rev.createdAt ? ` · ${formatDisplayDate(rev.createdAt)}` : ""}
                    </p>
                  </div>

                  {/* Star Display */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <FiStar
                        key={star}
                        size={15}
                        className={
                          star <= rev.rating
                            ? "fill-amber-400 text-amber-500"
                            : "text-slate-300"
                        }
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-bold text-[#082052]">
                      {rev.rating}/5
                    </span>
                  </div>
                </div>

                {Array.isArray(rev.tags) && rev.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rev.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-[#F8F0E5] px-2.5 py-1 text-[11px] font-semibold text-[#082052]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {rev.comment && (
                  <p className="mt-3 text-sm leading-6 text-[#082052]/80">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#082052]/10 pt-3">
                  {rev.status !== "approved" && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleModerate(rev._id, "approved")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <FiCheck size={14} /> Approve
                    </button>
                  )}

                  {rev.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={isUpdating}
                      onClick={() => handleModerate(rev._id, "rejected")}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-50"
                    >
                      <FiX size={14} /> Reject
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
