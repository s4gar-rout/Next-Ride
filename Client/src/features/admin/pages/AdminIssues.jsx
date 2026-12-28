import { useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import notify from "../../../lib/notify";
import {
  getAdminIssueById,
  getAdminIssues,
  updateAdminIssue,
} from "../../../services/admin.service";
import { ISSUE_CATEGORIES } from "../../../services/issue.service";
import IssueStatusBadge from "../../issues/components/IssueStatusBadge";

const ISSUE_STATUSES = ["Open", "In Progress", "Resolved", "Closed"];

const formatDateTime = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function AdminIssues() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const requestKey = `${statusFilter}:${categoryFilter}:${search.trim()}`;
  const [fetchState, setFetchState] = useState({
    requestKey: "",
    issues: [],
    error: "",
  });

  const [selectedIssue, setSelectedIssue] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [nextStatus, setNextStatus] = useState("Open");
  const [adminNotes, setAdminNotes] = useState("");
  const [customerUpdateMessage, setCustomerUpdateMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const savingRef = useRef(false);

  useEffect(() => {
    let active = true;
    getAdminIssues({
      limit: 50,
      ...(statusFilter && { status: statusFilter }),
      ...(categoryFilter && { category: categoryFilter }),
      ...(search.trim() && { search: search.trim() }),
    })
      .then((data) => {
        if (!active) return;
        setFetchState({
          requestKey,
          issues: Array.isArray(data?.issues) ? data.issues : [],
          error: "",
        });
      })
      .catch((err) => {
        if (!active) return;
        setFetchState({
          requestKey,
          issues: [],
          error: err?.message || "Failed to load issue reports.",
        });
      });

    return () => {
      active = false;
    };
  }, [requestKey, statusFilter, categoryFilter, search]);

  const loading = fetchState.requestKey !== requestKey;
  const issues = loading ? [] : fetchState.issues;
  const error = loading ? "" : fetchState.error;

  const openIssueDetail = async (id) => {
    try {
      setLoadingDetail(true);
      const detail = await getAdminIssueById(id);
      setSelectedIssue(detail);
      setNextStatus(detail?.status || "Open");
      setAdminNotes(detail?.adminNotes || "");
      setCustomerUpdateMessage("");
    } catch (err) {
      notify.error(err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSaveUpdate = async (event) => {
    event.preventDefault();
    if (!selectedIssue?._id || savingRef.current) return;

    try {
      savingRef.current = true;
      setSaving(true);
      const updated = await updateAdminIssue(selectedIssue._id, {
        status: nextStatus,
        adminNotes,
        ...(customerUpdateMessage.trim() && {
          customerUpdateMessage: customerUpdateMessage.trim(),
        }),
      });
      setSelectedIssue(updated);
      setCustomerUpdateMessage("");
      setFetchState((prev) => ({
        ...prev,
        issues: prev.issues.map((item) =>
          item._id === updated._id ? updated : item
        ),
      }));
      notify.success("Issue updated successfully.");
    } catch (err) {
      notify.error(err);
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#082052] sm:text-3xl">
          Issue Reports
        </h1>
        <p className="mt-1 text-sm text-[#082052]/65">
          Review customer-reported issues, manage statuses, and post customer-visible updates.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#082052]/10 bg-white p-4 sm:grid-cols-3">
        <div className="relative">
          <FiSearch
            size={15}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#082052]/45"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, customer, subject..."
            className="w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 py-2.5 pl-9 pr-3 text-xs text-[#082052] focus:border-[#082052] focus:outline-none"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 px-3 py-2.5 text-xs font-semibold text-[#082052] focus:border-[#082052] focus:outline-none"
        >
          <option value="">All Categories</option>
          {ISSUE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 px-3 py-2.5 text-xs font-semibold text-[#082052] focus:border-[#082052] focus:outline-none"
        >
          <option value="">All Statuses</option>
          {ISSUE_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[#082052]/65">
          <span
            className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#082052] border-t-transparent"
            aria-hidden="true"
          />
          <span>Loading reports...</span>
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 animate-pulse rounded-2xl border border-[#082052]/10 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          <FiAlertCircle className="mr-2 inline" /> {error}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
          {/* List */}
          <div className="space-y-3">
            {issues.length === 0 ? (
              <div className="rounded-2xl border border-[#082052]/10 bg-white p-8 text-center text-sm text-[#082052]/65">
                No issue reports match the current filters.
              </div>
            ) : (
              issues.map((item) => {
                const active = selectedIssue?._id === item._id;
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => openIssueDetail(item._id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      active
                        ? "border-[#082052] bg-[#F8F0E5]/70"
                        : "border-[#082052]/10 bg-white hover:bg-[#F8F0E5]/40"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#2868C7]">
                        {item.issueRef}
                      </span>
                      <IssueStatusBadge status={item.status} />
                    </div>
                    <p className="mt-1.5 truncate text-sm font-extrabold text-[#082052]">
                      {item.subject}
                    </p>
                    <p className="mt-1 text-xs text-[#082052]/70">
                      {item.customerName} • {item.category}
                    </p>
                    <p className="mt-1 text-[11px] text-[#082052]/55">
                      {formatDateTime(item.createdAt)}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail & Update Form */}
          <div className="h-fit rounded-2xl border border-[#082052]/10 bg-white p-6">
            {loadingDetail ? (
              <div className="space-y-3" aria-busy="true">
                <div className="h-5 w-1/3 animate-pulse rounded bg-[#082052]/10" />
                <div className="h-24 w-full animate-pulse rounded bg-[#082052]/10" />
              </div>
            ) : !selectedIssue ? (
              <p className="text-sm text-[#082052]/65">
                Select an issue report from the list to inspect details and update status.
              </p>
            ) : (
              <form onSubmit={handleSaveUpdate} className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#082052]/10 pb-4">
                  <div>
                    <p className="font-mono text-xs font-extrabold text-[#2868C7]">
                      {selectedIssue.issueRef}
                    </p>
                    <h2 className="mt-1 text-lg font-extrabold text-[#082052]">
                      {selectedIssue.subject}
                    </h2>
                  </div>
                  <IssueStatusBadge status={selectedIssue.status} />
                </div>

                <div className="grid gap-3 text-xs sm:grid-cols-2">
                  <div>
                    <p className="text-[#082052]/60">Customer</p>
                    <p className="font-bold text-[#082052]">
                      {selectedIssue.customerName}
                    </p>
                    <p className="text-[#082052]/75">
                      {selectedIssue.customerEmail}
                    </p>
                    {selectedIssue.customerPhone && (
                      <p className="text-[#082052]/75">
                        {selectedIssue.customerPhone}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-[#082052]/60">Category &amp; Date</p>
                    <p className="font-bold text-[#082052]">
                      {selectedIssue.category}
                    </p>
                    <p className="text-[#082052]/75">
                      {formatDateTime(selectedIssue.createdAt)}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-[#082052]/70">
                    Description
                  </p>
                  <p className="mt-1 whitespace-pre-line rounded-xl bg-[#F8F0E5]/50 p-3 text-xs leading-5 text-[#082052]">
                    {selectedIssue.description}
                  </p>
                </div>

                {selectedIssue.booking && (
                  <div className="rounded-xl border border-[#082052]/10 p-3 text-xs text-[#082052]">
                    <p className="font-bold">Linked Booking</p>
                    <p className="mt-1">
                      #{selectedIssue.booking._id?.slice(-6).toUpperCase()} ·{" "}
                      {selectedIssue.booking.pickupLocation} →{" "}
                      {selectedIssue.booking.dropLocation} (
                      {selectedIssue.booking.status})
                    </p>
                  </div>
                )}

                {selectedIssue.attachment?.url && (
                  <div>
                    <p className="mb-1.5 text-xs font-bold text-[#082052]/70">
                      Customer Attachment
                    </p>
                    <a
                      href={selectedIssue.attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-xl border border-[#082052]/10"
                    >
                      <img
                        src={selectedIssue.attachment.url}
                        alt="Issue attachment"
                        className="max-h-52 w-full object-cover"
                      />
                    </a>
                  </div>
                )}

                <div className="space-y-3 border-t border-[#082052]/10 pt-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#082052]">
                      Status
                    </label>
                    <select
                      value={nextStatus}
                      disabled={saving}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 px-3 py-2.5 text-xs font-bold text-[#082052] disabled:opacity-60"
                    >
                      {ISSUE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#082052]">
                      Internal Admin Notes (Private — never shown to customer)
                    </label>
                    <textarea
                      rows={3}
                      maxLength={2000}
                      disabled={saving}
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      placeholder="Internal investigation notes..."
                      className="w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 p-3 text-xs text-[#082052] disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#082052]">
                      Post Customer-Visible Update (Optional)
                    </label>
                    <textarea
                      rows={2}
                      maxLength={1500}
                      disabled={saving}
                      value={customerUpdateMessage}
                      onChange={(e) => setCustomerUpdateMessage(e.target.value)}
                      placeholder="Update message visible in customer's My Reports & email..."
                      className="w-full rounded-xl border border-[#082052]/15 bg-[#F8F0E5]/40 p-3 text-xs text-[#082052] disabled:opacity-60"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#082052] text-xs font-extrabold tracking-wider text-[#F8F0E5] transition hover:bg-[#164DA0] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? (
                      <>
                        <span
                          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                          aria-hidden="true"
                        />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>SAVE ISSUE UPDATE</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
