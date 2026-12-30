import { useEffect, useState } from "react";
import { FiAlertCircle } from "react-icons/fi";
import { getBusinessContactDetails } from "../../../services/settings.service";
import usePageMeta from "../../../hooks/usePageMeta";

export default function TermsAndConditions() {
  usePageMeta({
    title: "Terms & Conditions",
    description:
      "Read the Terms & Conditions governing chauffeur-driven bookings, packages, and pricing on NEXTRIDES.",
  });

  const [contact, setContact] = useState({ bookingPhone: "", supportEmail: "" });

  useEffect(() => {
    const controller = new AbortController();
    getBusinessContactDetails(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setContact(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="border-b border-[var(--nex-border)] pb-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
            LEGAL INFORMATION
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-xs text-[var(--nex-text-muted)]">
            Effective Date: To be confirmed upon owner publication
          </p>
        </header>

        <div
          role="note"
          className="flex items-start gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-5 text-[var(--nex-text)]"
        >
          <FiAlertCircle size={18} className="mt-0.5 shrink-0 text-amber-500" />
          <p>
            <strong>Draft Notice:</strong> This Terms &amp; Conditions document
            is a working draft reflecting the current NEXTRIDES platform
            workflow and must be reviewed and approved by the business owner or a
            qualified legal professional before final publication.
          </p>
        </div>

        <article className="space-y-5 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 text-sm leading-7 text-[var(--nex-text-muted)] sm:p-6">
          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              1. Introduction
            </h2>
            <p className="mt-2">
              These Terms &amp; Conditions govern your access to and use of the
              NEXTRIDES website and chauffeur-driven travel booking services. By
              creating an account or submitting a booking request on NEXTRIDES,
              you agree to these terms.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              2. Services Offered
            </h2>
            <p className="mt-2">
              NEXTRIDES provides chauffeur-driven vehicle bookings only.
              Self-drive rentals are not offered. Customers may submit requests
              for Direct Car Bookings (one-way or round-trip), Local Packages,
              and Tour Packages.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              3. Account Registration
            </h2>
            <p className="mt-2">
              To submit a booking, you must register an account using accurate
              name, email address, and mobile number details and complete email
              OTP verification. You are responsible for keeping your login
              credentials confidential.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              4. Booking Process
            </h2>
            <p className="mt-2">
              When you submit a Direct Car Booking, Local Package Booking, or
              Tour Package Booking, your request is recorded with a{" "}
              <strong className="text-[var(--nex-text)]">Pending</strong>{" "}
              status. Submitting a booking request does not automatically
              confirm vehicle dispatch.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              5. Booking Confirmation
            </h2>
            <p className="mt-2">
              All booking requests are reviewed by our admin team. A booking is
              confirmed only after admin approval and confirmation of the final
              agreed fare, at which point a confirmation email is sent to your
              registered email address.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              6. Vehicle Availability
            </h2>
            <p className="mt-2">
              Vehicle availability is subject to existing pending or confirmed
              bookings for the requested dates. If a selected vehicle is
              unavailable, our team may reject the request or coordinate an
              alternative directly with you.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              7. Pricing and Additional Charges
            </h2>
            <p className="mt-2">
              Estimated fares are calculated on the server using configured
              vehicle per-km rates or configured package prices. Additional
              charges—such as car-wise driver charges, extra kilometre or extra
              hour rates on local packages, night charges (when configured),
              toll tax, parking, and state permits—apply according to the
              configured pricing policy and are payable at actuals where stated.
              No online payment gateway is currently integrated on the website.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              8. Customer Responsibilities
            </h2>
            <p className="mt-2">
              Customers must provide accurate pickup details, valid contact
              numbers, and travel dates, and must treat the vehicle and
              chauffeur with respect throughout the journey.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              9. Chauffeur and Travel Conditions
            </h2>
            <p className="mt-2">
              All rides are operated by assigned chauffeurs. Route adjustments,
              waiting times, and local travel conditions should be coordinated
              directly with our team or assigned driver.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              10. Booking Cancellation
            </h2>
            <p className="mt-2">
              Customers may cancel a booking from their My Bookings dashboard
              while the booking status is Pending or Confirmed. For any
              cancellation-related questions or custom arrangements, please
              contact our team directly.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              11. Service Changes
            </h2>
            <p className="mt-2">
              NEXTRIDES reserves the right to update available vehicles,
              packages, pricing configurations, or these terms as business
              operations evolve.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              12. Limitation of Liability
            </h2>
            <p className="mt-2">
              To the extent permitted by applicable law, NEXTRIDES is not liable
              for indirect or consequential delays caused by traffic, weather,
              road closures, or circumstances beyond reasonable operational
              control.
            </p>
          </section>

          <section>
            <h2 className="text-base font-extrabold text-[var(--nex-text)]">
              13. Contact Information
            </h2>
            <p className="mt-2">
              For questions regarding these Terms &amp; Conditions, please
              contact NEXTRIDES
              {contact.bookingPhone ? ` by phone at ${contact.bookingPhone}` : ""}
              {contact.supportEmail ? ` or by email at ${contact.supportEmail}` : ""}
              {!contact.bookingPhone && !contact.supportEmail
                ? " via our Contact Us page"
                : ""}
              .
            </p>
          </section>
        </article>
      </div>
    </main>
  );
}
