
import { Link } from "react-router-dom";
import {
  FiArrowUpRight,
  FiInstagram,
  FiFacebook,
  FiMapPin,
} from "react-icons/fi";

const quickLinks = [
  { label: "Home", href: "/#home" },
  { label: "Our Fleet", href: "/#fleet" },
  { label: "Destinations", href: "/#destinations" },
  { label: "Packages", href: "/#packages" },
];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#040F27] px-5 pb-7 pt-16 text-[#F8F0E5] md:px-10">
      <div className="mx-auto max-w-[1450px]">
        <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-3">
          {/* Brand */}
          <div>
            <Link
              to="/"
              className="inline-block text-3xl font-extrabold tracking-[-2px] transition-opacity hover:opacity-80"
              aria-label="NEXTRIDE home"
            >
              NEXTRIDE<span className="text-[#5795FF]">.</span>
            </Link>

            <p className="mt-5 max-w-xs text-sm font-medium leading-7 text-white/60">
              Your journey, our priority. Discover a better way to travel
              with comfortable chauffeur-driven rides.
            </p>

            <div className="mt-5 flex items-center gap-2 text-xs font-medium text-white/50">
              <FiMapPin className="text-[#80AFFF]" size={14} />
              Jharsuguda, Odisha, India
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.18em] text-white">
              QUICK LINKS
            </h3>

            <nav
              aria-label="Footer navigation"
              className="flex flex-col items-start gap-4 text-sm font-medium text-white/65"
            >
              {quickLinks.map((item) => (
                <Link
                  key={item.label}
                  to={item.href}
                  className="transition-colors duration-200 hover:text-[#80AFFF]"
                >
                  {item.label}
                </Link>
              ))}

              <Link
                to="/about"
                className="transition-colors duration-200 hover:text-[#80AFFF]"
              >
                About Us
              </Link>
            </nav>
          </div>

          {/* Contact and social */}
          <div>
            <h3 className="mb-6 text-xs font-bold tracking-[0.18em] text-white">
              GET IN TOUCH
            </h3>

            <p className="max-w-xs text-sm font-medium leading-7 text-white/60">
              Have a question about your journey? Contact our team for
              booking assistance.
            </p>

            <Link
              to="/contact"
              className="group mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#80AFFF] transition-colors hover:text-white"
            >
              CONTACT US
              <FiArrowUpRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <div className="mt-7 flex gap-3">
              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-200 hover:border-[#5795FF]/50 hover:bg-[#5795FF]/10 hover:text-[#80AFFF]"
              >
                <FiInstagram size={18} />
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/65 transition-all duration-200 hover:border-[#5795FF]/50 hover:bg-[#5795FF]/10 hover:text-[#80AFFF]"
              >
                <FiFacebook size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col justify-between gap-5 pt-7 text-xs font-medium text-white/45 sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} NEXTRIDE. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <Link
              to="/privacy-policy"
              className="transition-colors hover:text-[#80AFFF]"
            >
              Privacy Policy
            </Link>

            <Link
              to="/terms"
              className="transition-colors hover:text-[#80AFFF]"
            >
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
