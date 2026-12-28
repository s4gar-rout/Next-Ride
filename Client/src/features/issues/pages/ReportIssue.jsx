import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiImage,
  FiSend,
  FiTrash2,
  FiUser,
} from "react-icons/fi";
import useAuth from "../../../hooks/useAuth";
import usePageMeta from "../../../hooks/usePageMeta";
import notify from "../../../lib/notify";
import { getMyBookings } from "../../../services/booking.service";
import {
  ISSUE_CATEGORIES,
  submitIssueReport,
} from "../../../services/issue.service";
import { formatDisplayDate } from "../../booking/utils/journeyParams";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s-]{8,15}$/;
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];
const MAX_FILE_BYTES = 5 * 1024 * 1024;

export default function ReportIssue() {
  usePageMeta({
    title: "Report an Issue",
    description:
      "Report a booking, vehicle, chauffeur, or technical issue with NEXTRIDES.",
  });

  const { user, isAuthenticated } = useAuth();

  const [bookingsState, setBookingsState] = useState({
    loaded: false,
    bookings: [],
  });

  const [form, setForm] = useState({
    category: "",
    bookingId: "",
    subject: "",
    description: "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [attachment, setAttachment] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submittedIssue, setSubmittedIssue] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const fileInputRef = useRef(null);

  const previewUrl = useMemo(
    () => (attachment ? URL.createObjectURL(attachment) : ""),
    [attachment]
  );

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();

    getMyBookings({ page: 1, limit: 50 }, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setBookingsState({
            loaded: true,
            bookings: Array.isArray(data?.bookings) ? data.bookings : [],
          });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setBookingsState({ loaded: true, bookings: [] });
        }
      });

    return () => controller.abort();
  }, [isAuthenticated]);

  const loadingBookings = isAuthenticated && !bookingsState.loaded;
  const bookings = bookingsState.bookings;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setErrors((prev) => ({ ...prev, attachment: "" }));
    if (!file) {
      setAttachment(null);
      return;
    }
    if (!ALLOWED_MIME.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        attachment: "Only JPEG, PNG, or WebP images are allowed.",
      }));
      event.target.value = "";
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        attachment: "Attachment must be smaller than 5 MB.",
      }));
      event.target.value = "";
      return;
    }
    setAttachment(file);
  };

  const validate = () => {
    const next = {};
    if (!form.category) {
      next.category = "Please select an issue category.";
    }
    if (form.subject.trim().length < 3 || form.subject.trim().length > 150) {
      next.subject = "Subject must be 3 to 150 characters.";
    }
    if (
      form.description.trim().length < 10 ||
      form.description.trim().length > 3000
    ) {
      next.description = "Description must be 10 to 3000 characters.";
    }

    if (!isAuthenticated) {
      if (
        form.customerName.trim().length < 2 ||
        form.customerName.trim().length > 80
      ) {
        next.customerName = "Full name must be 2 to 80 characters.";
      }
      if (!EMAIL_REGEX.test(form.customerEmail.trim())) {
        next.customerEmail = "Enter a valid email address.";
      }
      if (!PHONE_REGEX.test(form.customerPhone.trim())) {
        next.customerPhone = "Enter a valid phone number (8 to 15 digits).";
      }
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setApiError("");
    if (!validate()) return;

    submittingRef.current = true;
    setSubmitting(true);
    setUploadProgress(0);

    try {
      const fd = new FormData();
      fd.append("category", form.category);
      fd.append("subject", form.subject.trim());
      fd.append("description", form.description.trim());
      if (isAuthenticated && form.bookingId) {
        fd.append("bookingId", form.bookingId);
      }
      if (!isAuthenticated) {
        fd.append("customerName", form.customerName.trim());
        fd.append("customerEmail", form.customerEmail.trim());
        fd.append("customerPhone", form.customerPhone.trim());
      }
      if (attachment) {
        fd.append("attachment", attachment);
      }

      const created = await submitIssueReport(fd, (progressEvent) => {
        if (!progressEvent.total) return;
        const percent = Math.min(
          100,
          Math.round((progressEvent.loaded * 100) / progressEvent.total)
        );
        setUploadProgress(percent);
      });
      setSubmittedIssue(created);
      notify.success("Issue report submitted.");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to submit your report. Please try again.";
      setApiError(msg);
      notify.error(msg);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
      setUploadProgress(0);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--nex-bg)] px-5 pb-20 pt-28 text-[var(--nex-text)] sm:px-8 lg:px-12">
      <div className="mx-auto max-w-3xl">
        <header className="border-b border-[var(--nex-border)] pb-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
            CUSTOMER SUPPORT
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            WE&apos;RE HERE TO MAKE THINGS RIGHT.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--nex-text-muted)]">
            Experiencing an issue with your journey or booking? Tell us what
            happened and our team will look into it.
          </p>
        </header>

        {submittedIssue ? (
          <section className="mt-8 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center">
            <FiCheckCircle size={44} className="mx-auto text-emerald-500" />
            <h2 className="mt-4 text-2xl font-extrabold">
              Issue Report Submitted
            </h2>
            <p className="mt-2 text-sm text-[var(--nex-text-muted)]">
              Reference ID:{" "}
              <span className="font-mono font-bold text-[var(--nex-text)]">
                {submittedIssue.issueRef}
              </span>
            </p>
            <p className="mt-2 text-xs text-[var(--nex-text-muted)]">
              Your report is saved with status Open and will be reviewed by our team.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {isAuthenticated && (
                <Link
                  to="/my-reports"
                  className="rounded-xl bg-[var(--nex-btn-bg)] px-6 py-3 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] hover:bg-[var(--nex-btn-hover)]"
                >
                  TRACK MY REPORTS
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedIssue(null);
                  setAttachment(null);
                  setForm({
                    category: "",
                    bookingId: "",
                    subject: "",
                    description: "",
                    customerName: "",
                    customerEmail: "",
                    customerPhone: "",
                  });
                }}
                className="rounded-xl border border-[var(--nex-border)] px-6 py-3 text-xs font-bold hover:bg-[var(--nex-hover-bg)]"
              >
                REPORT ANOTHER ISSUE
              </button>
            </div>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 space-y-5 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6 sm:p-8"
          >
            {apiError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-3.5 text-xs font-medium text-[var(--nex-badge-danger-text)]"
              >
                <FiAlertCircle size={16} className="shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            {isAuthenticated && user ? (
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-4 text-xs">
                <div className="flex items-center gap-3">
                  <FiUser size={16} className="text-[var(--nex-focus-ring)]" />
                  <div>
                    <p className="font-bold text-[var(--nex-text)]">
                      {user.name}
                    </p>
                    <p className="text-[var(--nex-text-muted)]">{user.email}</p>
                  </div>
                </div>
                <Link
                  to="/my-reports"
                  className="font-bold text-[var(--nex-focus-ring)] hover:underline"
                >
                  My Reports
                </Link>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label
                    htmlFor="issue-name"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Full Name *
                  </label>
                  <input
                    id="issue-name"
                    name="customerName"
                    type="text"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="issue-email"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Email Address *
                  </label>
                  <input
                    id="issue-email"
                    name="customerEmail"
                    type="email"
                    value={form.customerEmail}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                  />
                  {errors.customerEmail && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.customerEmail}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="issue-phone"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="issue-phone"
                    name="customerPhone"
                    type="tel"
                    value={form.customerPhone}
                    onChange={handleChange}
                    placeholder="10-digit mobile"
                    className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                  />
                  {errors.customerPhone && (
                    <p className="mt-1 text-xs text-rose-500">
                      {errors.customerPhone}
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="issue-category"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Issue Category *
                </label>
                <select
                  id="issue-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                >
                  <option value="">Select a category</option>
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-xs text-rose-500">
                    {errors.category}
                  </p>
                )}
              </div>

              {isAuthenticated && (
                <div>
                  <label
                    htmlFor="issue-booking"
                    className="mb-1.5 flex items-center gap-2 text-xs font-semibold"
                  >
                    <span>Related Booking (Optional)</span>
                    {loadingBookings && (
                      <span
                        className="inline-block h-3 w-3 animate-spin rounded-full border-2 border-[var(--nex-focus-ring)] border-t-transparent"
                        aria-label="Loading bookings"
                      />
                    )}
                  </label>
                  <select
                    id="issue-booking"
                    name="bookingId"
                    value={form.bookingId}
                    onChange={handleChange}
                    disabled={loadingBookings || submitting || bookings.length === 0}
                    className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none disabled:opacity-60"
                  >
                    <option value="">
                      {loadingBookings
                        ? "Loading your bookings..."
                        : bookings.length === 0
                          ? "No bookings found"
                          : "None / General issue"}
                    </option>
                    {bookings.map((b) => (
                      <option key={b._id} value={b._id}>
                        #{b._id.slice(-6).toUpperCase()} · {b.pickupLocation} (
                        {formatDisplayDate(b.startDate)})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="issue-subject"
                className="mb-1.5 block text-xs font-semibold"
              >
                Subject *
              </label>
              <input
                id="issue-subject"
                name="subject"
                type="text"
                maxLength={150}
                value={form.subject}
                onChange={handleChange}
                placeholder="Brief summary of the issue"
                className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-rose-500">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="issue-description"
                className="mb-1.5 block text-xs font-semibold"
              >
                Detailed Description *
              </label>
              <textarea
                id="issue-description"
                name="description"
                rows={5}
                maxLength={3000}
                value={form.description}
                onChange={handleChange}
                placeholder="Please share what happened, including date/time or any helpful details..."
                className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="issue-attachment"
                className="mb-1.5 block text-xs font-semibold"
              >
                Attachment (Optional — JPEG, PNG, or WebP, max 5 MB)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label
                  className={`inline-flex items-center gap-2 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] px-4 py-2.5 text-xs font-bold ${
                    submitting
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer hover:bg-[var(--nex-hover-bg)]"
                  }`}
                >
                  <FiImage size={15} />
                  <span>{attachment ? attachment.name : "Choose Image"}</span>
                  <input
                    ref={fileInputRef}
                    id="issue-attachment"
                    type="file"
                    disabled={submitting}
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>

                {attachment && (
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setAttachment(null);
                      if (fileInputRef.current) fileInputRef.current.value = "";
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline disabled:opacity-50"
                  >
                    <FiTrash2 size={13} /> Remove
                  </button>
                )}
              </div>

              {previewUrl && (
                <div className="mt-3 overflow-hidden rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-2">
                  <img
                    src={previewUrl}
                    alt="Selected attachment preview"
                    className="max-h-48 w-full rounded-lg object-contain"
                  />
                </div>
              )}

              {submitting && attachment && (
                <div className="mt-2.5 space-y-1">
                  <div className="flex justify-between text-[11px] font-semibold text-[var(--nex-text-muted)]">
                    <span>Uploading attachment...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--nex-border)]">
                    <div
                      className="h-full bg-[var(--nex-focus-ring)] transition-all duration-200"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {errors.attachment && (
                <p className="mt-1 text-xs text-rose-500">
                  {errors.attachment}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                  />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiSend size={14} />
                  <span>SUBMIT ISSUE REPORT</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
