
import { useOutletContext } from "react-router-dom";

import HeroSection from "../components/HeroSection";
import BookingPanel from "../components/BookingPanel";
import FleetSection from "../components/FleetSection";
import DestinationsSection from "../components/DestinationsSection";
import PackagesSection from "../components/PackagesSection";
import WhyNexrideSection from "../components/WhyNexrideSection";
import TestimonialsSection from "../components/TestimonialsSection";
import Footer from "../components/Footer";

export default function Home() {
  const { dark, revealReady = true } = useOutletContext();

  return (
    <main
      className={`min-h-screen bg-transparent font-sans transition-colors duration-300 ${
        dark ? "text-[#F8F0E5]" : "text-[#082052]"
      }`}
    >
      <HeroSection dark={dark} revealReady={revealReady} />

      <BookingPanel dark={dark} />

      <FleetSection dark={dark} />

      <PackagesSection dark={dark} />

      <DestinationsSection />

      <WhyNexrideSection dark={dark} />

      <TestimonialsSection dark={dark} />

      <Footer />
    </main>
  );
}
