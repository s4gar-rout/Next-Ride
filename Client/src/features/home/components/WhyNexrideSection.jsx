import {
  FiShield,
  FiUserCheck,
  FiDollarSign,
  FiCheckCircle,
} from "react-icons/fi";
import {
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from "../../../components/MotionPrimitives";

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
      className={`scroll-mt-28 px-4 py-12 text-[#F8F0E5] transition-colors duration-300 sm:px-6 sm:py-16 md:px-10 lg:py-20 ${dark ? "bg-[#06132F]" : "bg-[#082052]"
        }`}
    >
      <div className="mx-auto grid max-w-[1450px] grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
        {/* Left content */}
        <RevealSection>
          <p className="mb-3.5 text-xs font-bold tracking-[0.22em] text-[#80AFFF]">
            WHY NEXTRIDE
          </p>

          <h2 className="max-w-xl text-3xl font-bold leading-[1.08] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
            Travel better.
            <br />
            Travel with{" "}
            <span className="nex-gradient-text">confidence.</span>
          </h2>

          <p className="mt-4 max-w-md text-sm font-medium leading-7 text-[#F8F0E5]/75 md:text-base">
            From choosing your vehicle to reaching your destination, NEXTRIDE
            makes chauffeur-driven travel simple, comfortable, and convenient.
          </p>
        </RevealSection>

        {/* Benefits */}
        <StaggerGroup className="border-t border-white/15">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <StaggerItem
                key={benefit.title}
                className="group flex items-start gap-4 border-b border-white/15 py-4 transition-colors duration-200 hover:border-[#80AFFF]/50 sm:gap-5 sm:py-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#80AFFF]/25 bg-[#80AFFF]/10 text-[#80AFFF] transition-colors duration-200 group-hover:border-[#80AFFF]/50 group-hover:bg-[#80AFFF]/15">
                  <Icon size={20} aria-hidden="true" />
                </div>

                <div className="min-w-0 pt-0.5">
                  <h3 className="text-base font-bold leading-snug tracking-wide text-[#F8F0E5] sm:text-lg">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 max-w-md text-sm font-medium leading-6 text-[#F8F0E5]/70">
                    {benefit.description}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
