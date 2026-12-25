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
        <div className="rounded-3xl border border-[#0A192F]/8 bg-white p-8 text-sm font-medium text-[#475569] shadow-[var(--shadow-apple)]">
          Cargando simulador interactivo...
        </div>
      }
    >
      <FirstTrialView />
    </Suspense>
  );
}
