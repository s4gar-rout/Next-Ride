import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiCalendar,
  FiChevronRight,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import usePageMeta from "../../../hooks/usePageMeta";
import {
  getMyReportById,
  getMyReports,
} from "../../../services/issue.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";
import IssueStatusBadge from "../components/IssueStatusBadge";

export default function MyReports() {
  usePageMeta({
    title: "My Reports",
    description: "Track the status and updates of your submitted NEXTRIDES issue reports.",
  });

  const [reloadKey, setReloadKey] = useState(0);
  const [listState, setListState] = useState({
    loadedKey: -1,
    reports: [],
    error: "",
  });

  const [selectedId, setSelectedId] = useState("");
  const [detailState, setDetailState] = useState({
    loadedId: "",
    report: null,
    error: "",
  });

  useEffect(() => {
    const controller = new AbortController();
    getMyReports({ page: 1, limit: 50 }, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const reports = Array.isArray(data?.reports) ? data.reports : [];
        setListState({ loadedKey: reloadKey, reports, error: "" });
        if (reports[0]?._id) {
          setSelectedId((prev) => prev || reports[0]._id);
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setListState({
          loadedKey: reloadKey,
          reports: [],
          error: err?.message || "Unable to load your reports.",
        });
      });
    return () => controller.abort();
  }, [reloadKey]);

  useEffect(() => {
    if (!selectedId) return;
    const controller = new AbortController();
    getMyReportById(selectedId, controller.signal)
      .then((report) => {
        if (!controller.signal.aborted) {
          setDetailState({ loadedId: selectedId, report, error: "" });
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err.name === "CanceledError" ||
          err.name === "AbortError"
        ) {
          return;
        }
        setDetailState({
          loadedId: selectedId,
          report: null,
          error: err?.message || "Unable to load report details.",
        });
      });
    return () => controller.abort();
  }, [selectedId]);

  const loading = listState.loadedKey !== reloadKey;
  const reports = loading ? [] : listState.reports;
  const error = loading ? "" : listState.error;

  const loadingDetail = Boolean(selectedId) && detailState.loadedId !== selectedId;
  const activeReport = loadingDetail ? null : detailState.report;

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--nex-border)] pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
              CUSTOMER SUPPORT
            </p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              My Reports
            </h1>
          </div>

          <Link
            to="/report-issue"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
          >
            <FiPlus size={15} /> REPORT AN ISSUE
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2" aria-busy="true">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-32 animate-pulse rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
              />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-8 text-center text-sm text-[var(--nex-badge-danger-text)]">
            <FiAlertCircle size={26} className="mx-auto mb-2" />
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] px-5 py-2.5 text-xs font-bold text-[var(--nex-btn-text)]"
            >
              <FiRefreshCw size={14} /> TRY AGAIN
            </button>
          </div>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-10 text-center">
            <p className="text-base font-bold">No issue reports submitted yet.</p>
            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Need help with a booking or ride? Submit a report and track updates here.
            </p>
            <Link
              to="/report-issue"
              className="mt-5 inline-flex h-11 items-center rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)]"
            >
              REPORT AN ISSUE
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            {/* Report list */}
            <div className="space-y-3">
              {reports.map((item) => {
                const active = selectedId === item._id;
                return (
                  <button
                    key={item._id}
                    type="button"
                    onClick={() => setSelectedId(item._id)}
                    className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-5 text-left transition ${
                      active
                        ? "border-[var(--nex-focus-ring)] bg-[var(--nex-hover-bg)]"
                        : "border-[var(--nex-border)] bg-[var(--nex-surface)] hover:bg-[var(--nex-hover-bg)]"
                    }`}
                  >
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono text-xs font-bold text-[var(--nex-focus-ring)]">
                          {item.issueRef}
                        </span>
                        <IssueStatusBadge status={item.status} />
                      </div>
                      <p className="truncate text-sm font-extrabold">
                        {item.subject}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--nex-text-muted)]">
                        <span>{item.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <FiCalendar size={12} />{" "}
                          {formatDisplayDate(item.createdAt)}
                        </span>
                      </div>
                    </div>
                    <FiChevronRight
                      size={18}
                      className="shrink-0 text-[var(--nex-text-muted)]"
                    />
                  </button>
                );
              })}
            </div>

            {/* Report details */}
            <section className="h-fit rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6">
              {loadingDetail ? (
                <div className="space-y-3" aria-busy="true">
                  <div className="h-4 w-32 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-6 w-2/3 animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                  <div className="h-24 w-full animate-pulse rounded bg-[var(--nex-hover-bg)]" />
                </div>
              ) : detailState.error ? (
                <div className="space-y-3 text-center text-sm text-[var(--nex-badge-danger-text)]">
                  <FiAlertCircle size={22} className="mx-auto" />
                  <p>{detailState.error}</p>
                  <button
                    type="button"
                    onClick={() => {
                      const current = selectedId;
                      setSelectedId("");
                      setTimeout(() => setSelectedId(current), 0);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--nex-btn-bg)] px-4 py-2 text-xs font-bold text-[var(--nex-btn-text)]"
                  >
                    <FiRefreshCw size={13} /> RETRY
                  </button>
                </div>
              ) : !activeReport ? (
                <p className="text-sm text-[var(--nex-text-muted)]">
                  Select a report to view details.
                </p>
              ) : (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--nex-border)] pb-4">
                    <div>
                      <p className="font-mono text-xs font-bold text-[var(--nex-focus-ring)]">
                        {activeReport.issueRef}
                      </p>
                      <h2 className="mt-1 text-lg font-extrabold">
                        {activeReport.subject}
                      </h2>
                    </div>
                    <IssueStatusBadge status={activeReport.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-[var(--nex-text-muted)]">Category</p>
                      <p className="mt-0.5 font-bold">{activeReport.category}</p>
                    </div>
                    <div>
                      <p className="text-[var(--nex-text-muted)]">Submitted</p>
                      <p className="mt-0.5 font-bold">
                        {formatDisplayDate(activeReport.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[var(--nex-text-muted)]">
                      Description
                    </p>
                    <p className="mt-1 whitespace-pre-line text-sm leading-6">
                      {activeReport.description}
                    </p>
                  </div>

                  {activeReport.booking && (
                    <div className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3.5 text-xs">
                      <p className="font-bold">Linked Booking</p>
                      <p className="mt-1 text-[var(--nex-text-muted)]">
                        #{activeReport.booking._id?.slice(-6).toUpperCase()} ·{" "}
                        {activeReport.booking.pickupLocation} →{" "}
                        {activeReport.booking.dropLocation}
                      </p>
                    </div>
                  )}

                  {activeReport.attachment?.url && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[var(--nex-text-muted)]">
                        Attachment
                      </p>
                      <a
                        href={activeReport.attachment.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block overflow-hidden rounded-xl border border-[var(--nex-border)]"
                      >
                        <img
                          src={activeReport.attachment.url}
                          alt="Issue attachment"
                          className="max-h-56 w-full object-cover"
                        />
                      </a>
                    </div>
                  )}

                  <div className="border-t border-[var(--nex-border)] pt-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--nex-text-muted)]">
                      Updates from NEXTRIDES
                    </h3>
                    {Array.isArray(activeReport.customerUpdates) &&
                    activeReport.customerUpdates.length > 0 ? (
                      <div className="mt-3 space-y-2.5">
                        {activeReport.customerUpdates.map((upd) => (
                          <div
                            key={upd._id}
                            className="rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-3 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <IssueStatusBadge status={upd.status} />
                              <span className="text-[var(--nex-text-muted)]">
                                {formatDisplayDate(upd.createdAt)}
                              </span>
                            </div>
                            <p className="mt-2 leading-5">{upd.message}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--nex-text-muted)]">
                        No updates posted yet. Our team will review your report
                        shortly.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
