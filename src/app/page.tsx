import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import HeroSplash from "@/components/HeroSplash";
import StatsAndGlimpse from "@/components/StatsAndGlimpse";
import ProgramsGrid from "@/components/ProgramsGrid";
import SnapshotReportSection from "@/components/SnapshotReportSection";
import FeaturedEventCountdown from "@/components/FeaturedEventCountdown";
import FeaturedPartners from "@/components/FeaturedPartners";
import EventHighlightsMedia from "@/components/EventHighlightsMedia";
import GetInTouchCTA from "@/components/GetInTouchCTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <HeroSplash />
      <Navbar />
      <main className="flex flex-col flex-grow w-full">
        <Hero />
        <FeaturedPartners />
        <FeaturedEventCountdown />
        <StatsAndGlimpse />
        <ProgramsGrid />
        <SnapshotReportSection />
        <EventHighlightsMedia />
        <GetInTouchCTA />
        <Footer />
      </main>
    </>
  );
}
