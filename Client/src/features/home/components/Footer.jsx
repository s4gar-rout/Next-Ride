import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiInstagram,
  FiFacebook,
  FiMapPin,
  FiPhone,
} from "react-icons/fi";
import BrandLogo from "../../../components/BrandLogo";
import useBusinessPhone from "../../../hooks/useBusinessPhone";
import { RevealSection } from "../../../components/MotionPrimitives";

const exploreLinks = [
  { label: "Home", to: "/" },
  { label: "Cars", to: "/cars" },
  { label: "Destinations", to: "/destinations" },
  { label: "Local Packages", to: "/packages" },
  { label: "Tour Packages", to: "/packages" },
];

const companyLinks = [
  { label: "About Us", to: "/about" },
  { label: "FAQs", to: "/faqs" },
  { label: "Contact Us", to: "/contact" },
  { label: "Report an Issue", to: "/report-issue" },
];

const legalLinks = [
  { label: "Terms & Conditions", to: "/terms-and-conditions" },
];

export default function Footer() {
  const { bookingPhone, telHref } = useBusinessPhone();

  return (
    <footer className="border-t border-white/12 bg-[#06132F] px-4 pb-8 pt-16 text-[#F8F0E5] sm:px-6 md:px-10">
      <RevealSection className="mx-auto max-w-[1450px]">
        <div className="grid grid-cols-1 gap-10 border-b border-white/12 pb-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="inline-block transition-opacity hover:opacity-80"
              aria-label="NEXTRIDES home"
            >
              <BrandLogo className="text-xl tracking-[0.24em] text-[#F8F0E5] sm:text-2xl" />
            </Link>

            <p className="mt-5 max-w-xs text-sm font-medium leading-7 text-[#F8F0E5]/78">
              Your journey, our priority. Discover a better way to travel with
              comfortable chauffeur-driven rides.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-[#F8F0E5]/72">
              <FiMapPin className="shrink-0 text-[#80AFFF]" size={14} />
              Jharsuguda, Odisha, India
            </div>

            {bookingPhone && (
              <div className="mt-2.5 flex items-center gap-2 text-xs font-medium text-[#F8F0E5]/80">
                <FiPhone className="shrink-0 text-[#80AFFF]" size={14} />
                {telHref ? (
                  <a href={telHref} className="hover:text-[#80AFFF] hover:underline">
                    {bookingPhone}
                  </a>
                ) : (
                  <span>{bookingPhone}</span>
                )}
              </div>
            )}
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-[#F8F0E5]">
              EXPLORE
            </h3>
            <nav
              aria-label="Explore navigation"
              className="flex flex-col items-start gap-3 text-sm font-medium text-[#F8F0E5]/75"
            >
              {exploreLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="transition-colors duration-200 hover:text-[#80AFFF]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Company */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-[#F8F0E5]">
              COMPANY
            </h3>
            <nav
              aria-label="Company navigation"
              className="flex flex-col items-start gap-3 text-sm font-medium text-[#F8F0E5]/75"
            >
              {companyLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="transition-colors duration-200 hover:text-[#80AFFF]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Legal & Social */}
          <div>
            <h3 className="mb-5 text-xs font-bold tracking-[0.18em] text-[#F8F0E5]">
              LEGAL
            </h3>
            <nav
              aria-label="Legal navigation"
              className="flex flex-col items-start gap-3 text-sm font-medium text-[#F8F0E5]/75"
            >
              {legalLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="transition-colors duration-200 hover:text-[#80AFFF]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              to="/contact"
              className="group mt-6 inline-flex items-center gap-2 text-xs font-bold tracking-wider text-[#80AFFF] transition-colors hover:text-white"
            >
              GET IN TOUCH
              <FiArrowUpRight
                size={15}
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <div className="mt-5 flex gap-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#F8F0E5]/75 transition-colors duration-200 hover:border-[#80AFFF]/60 hover:bg-[#80AFFF]/10 hover:text-[#80AFFF]"
              >
                <FiInstagram size={16} />
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#F8F0E5]/75 transition-colors duration-200 hover:border-[#80AFFF]/60 hover:bg-[#80AFFF]/10 hover:text-[#80AFFF]"
              >
                <FiFacebook size={16} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col justify-between gap-4 pt-7 text-xs font-medium text-[#F8F0E5]/68 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} NEXTRIDES. All rights reserved.</p>

          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <Link
              to="/terms-and-conditions"
              className="transition-colors hover:text-[#80AFFF]"
            >
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </RevealSection>
    </footer>
  );
}
