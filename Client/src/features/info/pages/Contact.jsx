import { useEffect, useRef, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiMail,
  FiPhone,
  FiSend,
} from "react-icons/fi";
import {
  getBusinessContactDetails,
  submitContactEnquiry,
} from "../../../services/settings.service";
import notify from "../../../lib/notify";
import Loader from "../../../components/Loader";
import usePageMeta from "../../../hooks/usePageMeta";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+?[\d\s-]{8,15}$/;

const initialForm = {
  name: "",
  email: "",
  phone: "",
  subject: "",
  message: "",
};

export default function Contact() {
  usePageMeta({
    title: "Contact Us",
    description:
      "Get in touch with NEXTRIDES for chauffeur-driven bookings, package questions, and travel support.",
  });

  const [contactState, setContactState] = useState({
    loaded: false,
    bookingPhone: "",
    supportEmail: "",
  });

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [sentSuccess, setSentSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    getBusinessContactDetails(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setContactState({
          loaded: true,
          bookingPhone: data.bookingPhone?.trim() || "",
          supportEmail: data.supportEmail?.trim() || "",
        });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setContactState((prev) => ({ ...prev, loaded: true }));
        }
      });
    return () => controller.abort();
  }, []);

  const normalizedTel = contactState.bookingPhone.replace(/[^\d+]/g, "");
  const telHref = normalizedTel.length >= 8 ? `tel:${normalizedTel}` : "";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setApiError("");
    setSentSuccess(false);
  };

  const validate = () => {
    const next = {};
    const name = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (name.length < 2 || name.length > 80) {
      next.name = "Full name must be 2 to 80 characters.";
    }
    if (!EMAIL_REGEX.test(email)) {
      next.email = "Enter a valid email address.";
    }
    if (!PHONE_REGEX.test(phone)) {
      next.phone = "Enter a valid phone number (8 to 15 digits).";
    }
    if (subject.length < 3 || subject.length > 120) {
      next.subject = "Subject must be 3 to 120 characters.";
    }
    if (message.length < 10 || message.length > 2000) {
      next.message = "Message must be 10 to 2000 characters.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submittingRef.current) return;

    setApiError("");
    setSentSuccess(false);

    if (!validate()) return;

    submittingRef.current = true;
    setSubmitting(true);

    try {
      await submitContactEnquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      setSentSuccess(true);
      setForm(initialForm);
      notify.success("Enquiry sent successfully.");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Unable to send enquiry right now. Please try again.";
      setApiError(msg);
      notify.error(msg);
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-6xl">
        {/* A. Hero */}
        <section className="border-b border-[var(--nex-border)] pb-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
            CONTACT NEXTRIDES
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            We&apos;re Here to Help.
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--nex-text-muted)]">
            Have a question about your next journey? Get in touch with our team.
          </p>
        </section>

        <div className="mt-6 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          {/* B. Contact Information & D. Direct Contact CTA */}
          <div className="space-y-6">
            <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-6">
              <h2 className="text-lg font-extrabold">Contact Information</h2>
              <p className="mt-1.5 text-xs text-[var(--nex-text-muted)]">
                Direct channels configured by our team.
              </p>

              {!contactState.loaded ? (
                <div className="mt-5 space-y-3" aria-busy="true">
                  <div className="h-14 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
                  <div className="h-14 animate-pulse rounded-xl bg-[var(--nex-hover-bg)]" />
                </div>
              ) : (
                <div className="mt-5 space-y-3">
                  {contactState.bookingPhone && (
                    <div className="flex items-center gap-3.5 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-4">
                      <FiPhone
                        size={18}
                        className="shrink-0 text-[var(--nex-focus-ring)]"
                      />
                      <div>
                        <p className="text-[11px] font-semibold text-[var(--nex-text-muted)]">
                          Booking Phone
                        </p>
                        {telHref ? (
                          <a
                            href={telHref}
                            className="text-sm font-extrabold hover:text-[var(--nex-focus-ring)] hover:underline"
                          >
                            {contactState.bookingPhone}
                          </a>
                        ) : (
                          <p className="text-sm font-extrabold">
                            {contactState.bookingPhone}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {contactState.supportEmail && (
                    <div className="flex items-center gap-3.5 rounded-xl border border-[var(--nex-border)] bg-[var(--nex-bg)] p-4">
                      <FiMail
                        size={18}
                        className="shrink-0 text-[var(--nex-focus-ring)]"
                      />
                      <div>
                        <p className="text-[11px] font-semibold text-[var(--nex-text-muted)]">
                          Business Email
                        </p>
                        <a
                          href={`mailto:${contactState.supportEmail}`}
                          className="break-all text-sm font-extrabold hover:text-[var(--nex-focus-ring)] hover:underline"
                        >
                          {contactState.supportEmail}
                        </a>
                      </div>
                    </div>
                  )}

                  {!contactState.bookingPhone && !contactState.supportEmail && (
                    <p className="text-sm text-[var(--nex-text-muted)]">
                      Use the enquiry form to reach our team directly.
                    </p>
                  )}
                </div>
              )}

              {telHref && (
                <a
                  href={telHref}
                  className="mt-6 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#082052] text-xs font-extrabold tracking-wider text-[#F8F0E5] transition hover:bg-[#164DA0]"
                >
                  <FiPhone size={15} /> CALL NOW
                </a>
              )}
            </div>
          </div>

          {/* C. Contact Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-4 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 sm:p-6"
          >
            <h2 className="text-lg font-extrabold">Send an Enquiry</h2>

            {sentSuccess && (
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs font-semibold text-emerald-500"
              >
                <FiCheckCircle size={16} className="shrink-0" />
                <span>Thank you! Your enquiry has been sent to our team.</span>
              </div>
            )}

            {apiError && (
              <div
                role="alert"
                className="flex items-center gap-2.5 rounded-xl border border-[var(--nex-badge-danger-border)] bg-[var(--nex-badge-danger-bg)] p-3.5 text-xs font-medium text-[var(--nex-badge-danger-text)]"
              >
                <FiAlertCircle size={16} className="shrink-0" />
                <span>{apiError}</span>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-rose-500">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-phone"
                  className="mb-1.5 block text-xs font-semibold"
                >
                  Phone Number *
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-rose-500">{errors.phone}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="mb-1.5 block text-xs font-semibold"
              >
                Email Address *
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-500">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1.5 block text-xs font-semibold"
              >
                Subject *
              </label>
              <input
                id="contact-subject"
                name="subject"
                type="text"
                value={form.subject}
                onChange={handleChange}
                placeholder="Booking enquiry, package question, etc."
                className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
              />
              {errors.subject && (
                <p className="mt-1 text-xs text-rose-500">{errors.subject}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="mb-1.5 block text-xs font-semibold"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={4}
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us about your travel dates, route, or question..."
                className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] px-4 py-3 text-sm focus:border-[var(--nex-focus-ring)] focus:outline-none"
              />
              {errors.message && (
                <p className="mt-1 text-xs text-rose-500">{errors.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--nex-btn-bg)] text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? <Loader size="small" label="" /> : <FiSend size={14} />}
              <span>{submitting ? "SENDING ENQUIRY..." : "SEND MESSAGE"}</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
