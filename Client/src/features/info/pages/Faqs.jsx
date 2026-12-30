import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import usePageMeta from "../../../hooks/usePageMeta";

const FAQ_CATEGORIES = [
  "All",
  "Booking",
  "Pricing",
  "Packages",
  "Account",
  "Cancellation",
];

const FAQ_ITEMS = [
  // Booking
  {
    id: "book-vehicle",
    category: "Booking",
    question: "How can I book a vehicle?",
    answer:
      "Sign in to your NEXTRIDES account, choose a vehicle from the Cars page or select a Local or Tour Package, enter your journey details, review the estimated price breakdown, and click Confirm Booking to submit your request.",
  },
  {
    id: "booking-confirmation",
    category: "Booking",
    question: "How does the booking confirmation process work?",
    answer:
      "Every submitted booking starts with a Pending status. Our team reviews vehicle availability and confirms the final agreed fare through the admin review workflow, after which you receive an email notification.",
  },
  {
    id: "book-with-driver",
    category: "Booking",
    question: "Can I book a vehicle with a driver?",
    answer:
      "Yes. NEXTRIDES provides chauffeur-driven bookings only. Self-drive rentals are not offered.",
  },
  {
    id: "check-booking-status",
    category: "Booking",
    question: "Where can I check my booking status?",
    answer:
      "Log in to your account and open the My Bookings page from the navigation menu to view all your bookings and their current status (Pending, Confirmed, Rejected, Cancelled, or Completed).",
  },
  // Pricing
  {
    id: "fare-calculated",
    category: "Pricing",
    question: "How is the booking fare calculated?",
    answer:
      "For direct car bookings, the base fare is calculated using the vehicle's configured one-way or round-trip per-km rate multiplied by your estimated distance, plus any applicable car-wise driver charge. For Local and Tour Packages, pricing uses the configured package price for your selected vehicle.",
  },
  {
    id: "included-km",
    category: "Pricing",
    question: "What are included kilometres?",
    answer:
      "Local Packages include a configured number of kilometres and duration hours (for example, 40 km / 4 hrs or 60 km / 6 hrs), displayed on the package page before you book.",
  },
  {
    id: "exceed-included-km",
    category: "Pricing",
    question: "What happens if I exceed the included kilometres?",
    answer:
      "If a Local Package journey exceeds the included kilometres or duration hours, the configured Extra KM rate and Extra Hour rate shown on the package apply.",
  },
  {
    id: "tolls-parking-permits",
    category: "Pricing",
    question: "Are tolls, parking and permits included?",
    answer:
      "No. Toll tax, parking charges, and state permits (if applicable) are payable separately at actual cost.",
  },
  {
    id: "night-charges",
    category: "Pricing",
    question: "Are night charges applicable?",
    answer:
      "Night charges apply only when configured in the active pricing policy for your trip. Any applicable charges are shown in the booking estimate or confirmed by our team before final confirmation.",
  },
  {
    id: "driver-allowance-package",
    category: "Pricing",
    question: "Is driver allowance included in the package price?",
    answer:
      "Local and Tour Packages use the configured package fare for the selected vehicle. For direct car bookings, the car-wise driver charge snapshot is displayed separately in the booking summary. Please contact our team if you need clarification for a specific route.",
  },
  // Packages
  {
    id: "what-is-local-package",
    category: "Packages",
    question: "What is a Local Package?",
    answer:
      "A Local Package is a chauffeur-driven ride with a fixed duration (in hours) and included kilometres, along with configured extra km and extra hour rates.",
  },
  {
    id: "what-is-tour-package",
    category: "Packages",
    question: "What is a Tour Package?",
    answer:
      "A Tour Package is a curated destination trip with a defined destination, duration, itinerary description, and vehicle-specific package pricing.",
  },
  {
    id: "view-itineraries",
    category: "Packages",
    question: "How can I view package itineraries?",
    answer:
      "Visit the Destinations or Packages page and open any package card to review its description, duration, included kilometres, and vehicle pricing before booking.",
  },
  {
    id: "select-vehicle-package",
    category: "Packages",
    question: "Can I select an available vehicle for a package?",
    answer:
      "Yes. On both Local Package and Tour Package booking pages, you can choose from the vehicles assigned to that package and view each vehicle's package price.",
  },
  // Account
  {
    id: "create-account",
    category: "Account",
    question: "How can I create an account?",
    answer:
      "Click Register, enter your name, email address, 10-digit mobile number, and password, and verify your email using the 6-digit OTP sent to your inbox.",
  },
  {
    id: "reset-password",
    category: "Account",
    question: "How can I reset my password?",
    answer:
      "Go to the Login page and click Forgot Password. Enter your registered email address to receive a password reset OTP and set a new password.",
  },
  {
    id: "view-booking-history",
    category: "Account",
    question: "Where can I view my booking history?",
    answer:
      "Once signed in, open My Bookings from your user menu to view your complete booking history, filter by status, and inspect full booking details.",
  },
  // Cancellation
  {
    id: "cancel-booking",
    category: "Cancellation",
    question: "How can I cancel a booking?",
    answer:
      "Open My Bookings, select the booking you wish to cancel, and click Cancel Booking. Bookings can be cancelled while their status is Pending or Confirmed.",
  },
  {
    id: "after-cancellation",
    category: "Cancellation",
    question: "What happens after a booking is cancelled?",
    answer:
      "Your booking status is immediately updated to Cancelled, the vehicle slot is released, and a cancellation notification is sent. Since online payments are not collected on the website, please contact our team directly for any special arrangements.",
  },
];

export default function Faqs() {
  usePageMeta({
    title: "FAQs",
    description:
      "Find answers to common questions about NEXTRIDES chauffeur-driven bookings, pricing, packages, accounts, and cancellations.",
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [search, selectedCategory]);

  return (
    <main className="min-h-screen bg-transparent px-5 pb-12 pt-5 text-[var(--nex-text)] sm:px-8 sm:pb-16 sm:pt-8 lg:px-12 lg:pt-10">
      <div className="mx-auto max-w-4xl">
        <div className="border-b border-[var(--nex-border)] pb-5 sm:pb-6">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--nex-focus-ring)]">
            HELP CENTER
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--nex-text-muted)]">
            Everything you need to know about booking chauffeur-driven rides,
            local and tour packages, pricing, and managing your account on
            NEXTRIDES.
          </p>

          {/* Search input */}
          <div className="relative mt-6">
            <FiSearch
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--nex-text-muted)]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g. booking, package, cancel, OTP)..."
              aria-label="Search frequently asked questions"
              className="w-full rounded-xl border border-[var(--nex-border)] bg-[var(--nex-input-bg)] py-3.5 pl-11 pr-4 text-sm text-[var(--nex-text)] placeholder:text-[var(--nex-text-muted)] focus:border-[var(--nex-focus-ring)] focus:outline-none"
            />
          </div>

          {/* Category filters */}
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="FAQ categories"
          >
            {FAQ_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                    active
                      ? "bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)]"
                      : "border border-[var(--nex-border)] bg-[var(--nex-surface)] text-[var(--nex-text-muted)] hover:bg-[var(--nex-hover-bg)] hover:text-[var(--nex-text)]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Accordion list */}
        <div className="mt-6 space-y-3">
          {filteredFaqs.length === 0 ? (
            <div className="rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-8 text-center">
              <p className="text-sm font-semibold">
                No matching questions found.
              </p>
              <p className="mt-1 text-xs text-[var(--nex-text-muted)]">
                Try clearing your search or{" "}
                <Link
                  to="/contact"
                  className="font-bold text-[var(--nex-focus-ring)] hover:underline"
                >
                  contact our team
                </Link>
                .
              </p>
            </div>
          ) : (
            filteredFaqs.map((item) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? "" : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[var(--nex-hover-bg)] sm:px-6"
                  >
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--nex-focus-ring)]">
                        {item.category}
                      </span>
                      <p className="mt-0.5 text-sm font-bold sm:text-base">
                        {item.question}
                      </p>
                    </div>
                    <FiChevronDown
                      size={18}
                      className={`shrink-0 text-[var(--nex-text-muted)] transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      className="border-t border-[var(--nex-border)] px-5 py-4 text-sm leading-6 text-[var(--nex-text-muted)] sm:px-6"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <div className="mt-8 rounded-2xl border border-[var(--nex-border)] bg-[var(--nex-surface)] p-5 text-center sm:p-6">
          <h2 className="text-lg font-extrabold">Still have a question?</h2>
          <p className="mt-1.5 text-sm text-[var(--nex-text-muted)]">
            Reach out to our team for route or booking assistance.
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex h-11 items-center rounded-xl bg-[var(--nex-btn-bg)] px-6 text-xs font-extrabold tracking-wider text-[var(--nex-btn-text)] transition-colors hover:bg-[var(--nex-btn-hover)]"
          >
            CONTACT US
          </Link>
        </div>
      </div>
    </main>
  );
}
