import HeroFx from "@/components/HeroFx";
import AboutSection from "@/components/sections/AboutSection";
import EventsSection from "@/components/sections/EventsSection";
import JoinSection from "@/components/sections/JoinSection";
import HexdumpSection from "@/components/sections/HexdumpSection";

export default function Home() {
  return (
    <>
      <HeroFx />
      <AboutSection />
      <EventsSection />
      <JoinSection />
      <HexdumpSection />
    </>
  );
}
