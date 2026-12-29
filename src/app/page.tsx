import { HeroInteractive } from "@/components/home/HeroInteractive";
import { UsefulProfilesAside } from "@/components/home/UsefulProfilesAside";
import { WhySection } from "@/components/home/WhySection";
import { APPLIANCES } from "@/data/appliances";

export default function HomePage() {
  return (
    <div className="bg-[#F3EFE6]">
      <HeroInteractive applianceCount={APPLIANCES.length} />
      <UsefulProfilesAside />
      <WhySection />
    </div>
  );
}
