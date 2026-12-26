
import {
  FiShield,
  FiUserCheck,
  FiDollarSign,
  FiCheckCircle,
} from "react-icons/fi";

const benefits = [
  {
    icon: FiShield,
    title: "Reliable journeys",
    description:
      "A booking experience designed around your comfort, safety, and confidence.",
  },
  {
    icon: FiUserCheck,
    title: "Professional service",
    description:
      "Enjoy comfortable chauffeur-driven travel with a focus on a relaxed journey.",
  },
  {
    icon: FiDollarSign,
    title: "Transparent pricing",
    description:
      "Explore estimated per-kilometre rates before submitting your booking request.",
  },
  {
    icon: FiCheckCircle,
    title: "Booking confirmation",
    description:
      "Receive confirmation once your booking request has been reviewed and approved.",
  },
];

export default function WhyNexrideSection({ dark = true }) {
  return (
    <section
      id="about"
      className={`scroll-mt-28 px-5 py-20 transition-colors duration-300 md:px-10 lg:py-28 ${
        dark ? "bg-[#040F27]" : "bg-[#082052]"
      } text-[#F8F0E5]`}
    >
      <div className="mx-auto grid max-w-[1450px] gap-14 lg:grid-cols-2 lg:items-center lg:gap-20">
        {/* Left content */}
        <div>
          <p className="mb-5 text-xs font-bold tracking-[0.22em] text-[#80AFFF]">
            WHY NEXTRIDE
          </p>

          <h2 className="max-w-xl text-4xl font-bold leading-[1.08] tracking-[-0.055em] sm:text-5xl md:text-6xl">
            Travel better.
            <br />
            Travel with{" "}
            <span className="nex-gradient-text">confidence.</span>
          </h2>

          <p className="mt-7 max-w-md text-sm font-medium leading-7 text-white/70 md:text-base">
            From choosing your vehicle to reaching your destination,
            NEXTRIDE makes chauffeur-driven travel simple, comfortable,
            and convenient.
          </p>
        </div>

        {/* Benefits */}
        <div className="border-t border-white/15">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="group flex gap-5 border-b border-white/15 py-6 transition-colors duration-300 hover:border-[#5795FF]/50"
              >
                <div className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#5795FF]/20 bg-[#5795FF]/10 text-[#80AFFF] transition-all duration-300 group-hover:border-[#5795FF]/50 group-hover:bg-[#5795FF]/20">
                  <Icon size={21} aria-hidden="true" />
                </div>

                <div>
                  <h3 className="text-base font-bold tracking-wide sm:text-lg">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 max-w-md text-sm font-medium leading-6 text-white/65">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
