import HeroFx from "@/components/HeroFx";
import AboutSection from "@/components/sections/AboutSection";
import EventsSection from "@/components/sections/EventsSection";
import SwarmSection from "@/components/sections/SwarmSection";
import LogsSection from "@/components/sections/LogsSection";
import JoinSection from "@/components/sections/JoinSection";
import ContactSection from "@/components/sections/ContactSection";
import HexdumpSection from "@/components/sections/HexdumpSection";

export default function Home() {
  return (
    <>
      <HeroFx />
      <AboutSection />
      <EventsSection />
      <SwarmSection />
      <LogsSection />
      <JoinSection />
      <ContactSection />
      <HexdumpSection />
    </>
  );
}
