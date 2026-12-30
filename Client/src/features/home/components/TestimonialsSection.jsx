import {
  FiShield,
  FiMapPin,
  FiThumbsUp,
} from "react-icons/fi";
import {
  RevealSection,
  StaggerGroup,
  StaggerItem,
} from "../../../components/MotionPrimitives";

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
      className="bg-transparent px-4 py-12 transition-colors duration-300 sm:px-6 sm:py-16 md:px-10 lg:py-20"
    >
      <div className="mx-auto max-w-[1450px]">
        {/* Section heading */}
        <RevealSection className="mb-8 max-w-2xl sm:mb-9">
          <p
            className={`mb-3 text-xs font-bold tracking-[0.22em] ${dark ? "text-[#80AFFF]" : "text-[#2868C7]"
              }`}
          >
            THE NEXTRIDE EXPERIENCE
          </p>

          <h2
            className={`text-3xl font-bold leading-[1.1] tracking-[-0.04em] sm:text-5xl ${dark ? "text-[#F8F0E5]" : "text-[#082052]"
              }`}
          >
            A better way
            <br />
            to travel.
          </h2>

          <p
            className={`mt-4 text-sm font-medium leading-7 sm:text-base ${dark ? "text-[#F8F0E5]/75" : "text-[#52627A]"
              }`}
          >
            Every journey should feel comfortable, convenient, and thoughtfully
            planned. That&apos;s the experience we&apos;re building with
            NEXTRIDE.
          </p>
        </RevealSection>

        {/* Experience cards */}
        <StaggerGroup className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <StaggerItem
                key={item.title}
                className="flex h-full md:last:col-span-2 lg:last:col-span-1"
              >
                <article
                  className={`group flex h-full w-full flex-col rounded-2xl border p-5 transition-all duration-200 hover:-translate-y-0.5 sm:p-6 ${
                    dark
                      ? "border-white/12 bg-[#06132F]/65 hover:border-[#80AFFF]/40"
                      : "border-[#082052]/12 bg-white shadow-[0_6px_20px_rgba(8,32,82,0.04)] hover:border-[#2868C7]/40 hover:shadow-[0_12px_28px_rgba(8,32,82,0.08)]"
                  }`}
                >
                <div className="mb-5 flex items-center justify-between gap-4 sm:mb-6">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${dark
                      ? "border-[#80AFFF]/25 bg-[#80AFFF]/10 text-[#80AFFF]"
                      : "border-[#2868C7]/20 bg-[#2868C7]/10 text-[#2868C7]"
                      }`}
                  >
                    <Icon size={22} aria-hidden="true" />
                  </div>

                  <span
                    className={`whitespace-nowrap text-[10px] font-bold tracking-[0.16em] ${dark ? "text-[#80AFFF]/85" : "text-[#2868C7]"
                      }`}
                  >
                    {item.label}
                  </span>
                </div>

                <h3
                  className={`text-lg font-bold leading-snug ${dark ? "text-[#F8F0E5]" : "text-[#082052]"
                    }`}
                >
                  {item.title}
                </h3>

                <p
                  className={`mt-3 text-sm font-medium leading-7 ${dark ? "text-[#F8F0E5]/75" : "text-[#52627A]"
                    }`}
                >
                  {item.message}
                </p>

                <div className="mt-auto pt-5 sm:pt-6">
                  <div
                    className={`h-px w-full ${dark ? "bg-white/12" : "bg-[#082052]/12"
                      }`}
                  />
                </div>
              </article>
            </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
}
