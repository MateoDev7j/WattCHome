import type { Metadata } from "next";
import { Suspense } from "react";
import { FirstTrialView } from "@/components/trial/FirstTrialView";

export const metadata: Metadata = {
  title: "Haz tu primera prueba · WattCHome",
  description:
    "Simula al instante el consumo eléctrico y el gasto en euros de varios electrodomésticos de tu hogar.",
};

export default function PrimeraPruebaPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-[14px] border border-[#12201A]/16 bg-[#FFFDF8] p-8 text-sm font-medium text-[#3F5249] shadow-[var(--shadow-card)]">
          Cargando simulador interactivo...
        </div>
      }
    >
      <FirstTrialView />
    </Suspense>
  );
}
