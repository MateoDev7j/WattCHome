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
        <div className="min-h-screen bg-[#071324] px-4 py-12 text-[#F7F3E8] sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl rounded-[14px] border border-[#7DD3FC]/20 bg-[#0D1C33] p-8 font-mono text-sm text-[#B8CEE6]">
            Cargando simulador interactivo…
          </div>
        </div>
      }
    >
      <FirstTrialView />
    </Suspense>
  );
}
