import HeroFx from "@/components/HeroFx";
import AboutSection from "@/components/sections/AboutSection";
import EventsSection from "@/components/sections/EventsSection";
import LogsSection from "@/components/sections/LogsSection";
import JoinSection from "@/components/sections/JoinSection";
// HexdumpSection is disabled for now — kept in the codebase for later.
// import HexdumpSection from "@/components/sections/HexdumpSection";

export default function Home() {
  return (
    <>
      <HeroFx />
      <EventsSection />
      <LogsSection />
      <JoinSection />
      <AboutSection />
    </>
  );
}
