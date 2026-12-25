import { HeroInteractive } from "@/components/home/HeroInteractive";
import { UsefulProfilesAside } from "@/components/home/UsefulProfilesAside";
import { WhySection } from "@/components/home/WhySection";
import { APPLIANCES } from "@/data/appliances";

export default function HomePage() {
  return (
    <div className="space-y-8 sm:space-y-12">
      {/* Zona superior asimétrica: Hero galaxia interactivo + Tarjetas calibrables */}
      <section
        aria-label="Portada y perfiles de uso"
        className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
      >
        <HeroInteractive applianceCount={APPLIANCES.length} />
        <UsefulProfilesAside />
      </section>

      {/* Zona inferior: Artículo deslizante de alto contraste */}
      <WhySection />
    </div>
  );
}
