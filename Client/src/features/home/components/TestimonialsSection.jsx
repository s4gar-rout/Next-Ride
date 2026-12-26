
import {
  FiShield,
  FiMapPin,
  FiThumbsUp,
} from "react-icons/fi";

const highlights = [
  {
    icon: FiShield,
    title: "Comfort comes first",
    message:
      "Choose a vehicle that suits your travel needs and enjoy a more comfortable journey.",
    label: "YOUR COMFORT",
  },
  {
    icon: FiMapPin,
    title: "Journeys made simple",
    message:
      "Plan your pickup, destination, and travel details through a straightforward booking experience.",
    label: "EASY PLANNING",
  },
  {
    icon: FiThumbsUp,
    title: "Travel with confidence",
    message:
      "Get clear booking details and confirmation after your request is approved.",
    label: "PEACE OF MIND",
  },
];

export default function TestimonialsSection({ dark = true }) {
  return (
    <section
      className={`px-5 py-20 transition-colors duration-300 md:px-10 lg:py-28 ${
        dark ? "bg-[#06132F]" : "bg-[#F8F0E5]"
      }`}
    >
      <div className="mx-auto max-w-[1450px]">
        {/* Section heading */}
        <div className="mb-12 max-w-2xl">
          <p className="mb-4 text-xs font-bold tracking-[0.22em] text-[#5795FF]">
            THE NEXTRIDE EXPERIENCE
          </p>

          <h2
            className={`text-4xl font-bold leading-[1.1] tracking-[-0.055em] sm:text-5xl ${
              dark ? "text-[#F8F0E5]" : "text-[#082052]"
            }`}
          >
            A better way
            <br />
            to travel.
          </h2>

          <p
            className={`mt-5 text-sm font-medium leading-7 sm:text-base ${
              dark ? "text-slate-300" : "text-slate-600"
            }`}
          >
            Every journey should feel comfortable, convenient, and
            thoughtfully planned. That's the experience we're building
            with NEXTRIDE.
          </p>
        </div>

        {/* Experience cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.title}
                className={`group rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 ${
                  dark
                    ? "border-white/10 bg-[#102753] hover:border-[#5795FF]/40 hover:bg-[#142F60]"
                    : "border-[#082052]/10 bg-white/70 hover:border-[#5795FF]/40 hover:bg-white"
                }`}
              >
                <div className="mb-8 flex items-center justify-between">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                      dark
                        ? "border-[#5795FF]/20 bg-[#5795FF]/10 text-[#80AFFF]"
                        : "border-[#5795FF]/20 bg-[#5795FF]/10 text-[#2869C7]"
                    }`}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </div>

                  <span
                    className={`text-[10px] font-bold tracking-[0.16em] ${
                      dark ? "text-blue-300/70" : "text-[#2869C7]/70"
                    }`}
                  >
                    {item.label}
                  </span>
                </div>

                <h3
                  className={`text-lg font-bold ${
                    dark ? "text-[#F8F0E5]" : "text-[#082052]"
                  }`}
                >
                  {item.title}
                </h3>

                <p
                  className={`mt-3 text-sm font-medium leading-7 ${
                    dark ? "text-slate-300" : "text-slate-600"
                  }`}
                >
                  {item.message}
                </p>

                <div
                  className={`mt-8 h-px w-full ${
                    dark ? "bg-white/10" : "bg-[#082052]/10"
                  }`}
                />
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
