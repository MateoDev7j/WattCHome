import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { InteriorHeaderBand } from "@/components/ui/InteriorHeaderBand";

export const metadata: Metadata = {
  title: "Términos de uso · WattCHome",
  description:
    "Condiciones básicas de uso de la calculadora doméstica WattCHome.",
};

export default function TerminosPage() {
  return (
    <div className="bg-[#F3EFE6]">
      <InteriorHeaderBand
        eyebrow="Información legal"
        title="Términos de uso"
        subtitle="Condiciones claras sobre el funcionamiento orientativo y gratuito de WattCHome."
        action={
          <Link
            href="/"
            className="press-tactile inline-flex h-10 items-center gap-2 rounded-full border border-[#93C5FD]/30 bg-[#0D213D]/85 px-4 text-xs font-semibold text-[#FFFDF8] hover:border-[#6EE7B7]/55 hover:bg-[#122B4E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>Volver a WattCHome</span>
          </Link>
        }
      />

      <div className="mx-auto max-w-4xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        <article className="space-y-6 rounded-[14px] border border-[#12201A]/16 bg-[#FFFDF8] p-6 text-sm leading-relaxed text-[#3F5249] shadow-[var(--shadow-card)] sm:p-8">
          <section>
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#0E1C16]">
              <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
              <span>1. Naturaleza orientativa de los cálculos</span>
            </h2>
            <p className="mt-2">
              WattCHome calcula estimaciones de consumo eléctrico tomando meses
              de 30 días a partir de la potencia media (W), horas de uso,
              stand-by y tarifa en €/kWh introducida por el usuario. Los
              importes son orientativos y no incluyen términos fijos de
              potencia, alquiler de contador ni impuestos salvo que compares tus
              recibos reales en Mi Hogar.
            </p>
          </section>

          <section className="border-t border-[#12201A]/12 pt-5">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#0E1C16]">
              <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
              <span>2. Uso del servicio</span>
            </h2>
            <p className="mt-2">
              La herramienta se ofrece de forma gratuita para uso doméstico o de
              pequeñas oficinas. Eres responsable de conservar tus credenciales
              de acceso y de la veracidad de los datos que introduzcas.
            </p>
          </section>

          <section className="border-t border-[#12201A]/12 pt-5">
            <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#0E1C16]">
              <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
              <span>3. Contacto</span>
            </h2>
            <p className="mt-2">
              WattCHome es un proyecto desarrollado por Mateo Ortuño. Puedes
              escribir ante cualquier duda o incidencia a{" "}
              <a
                href="mailto:mateoortuno11@gmail.com"
                className="font-medium text-[#0B6E5B] underline-offset-4 hover:underline"
              >
                mateoortuno11@gmail.com
              </a>
              .
            </p>
          </section>
        </article>
      </div>
    </div>
  );
}
