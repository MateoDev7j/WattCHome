import type { ReactNode } from "react";
import { PixelBoltGlyph } from "@/components/BrandMark";

interface InteriorHeaderBandProps {
  title: string;
  subtitle: ReactNode;
  eyebrow?: string;
  action?: ReactNode;
  bottomSlot?: ReactNode;
}

/**
 * Banda de cabecera azul marino de identidad WattCHome para vistas interiores
 * (Catálogo, Simulador, Mi Hogar) con borde inferior difuminado en dither hacia #F3EFE6.
 */
export function InteriorHeaderBand({
  title,
  subtitle,
  eyebrow,
  action,
  bottomSlot,
}: InteriorHeaderBandProps) {
  return (
    <section className="relative bg-[#F3EFE6]">
      <div className="bg-[#071324] text-[#FFFDF8]">
        <div className="mx-auto max-w-6xl px-4 pb-6 pt-7 sm:px-6 sm:pb-7 sm:pt-9 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              {eyebrow && (
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#BAE6FD]">
                  <PixelBoltGlyph className="h-3.5 w-3 shrink-0" />
                  <span>{eyebrow}</span>
                </p>
              )}
              <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#FFFDF8] sm:text-4xl">
                {title}
              </h1>
              <div className="mt-2 max-w-2xl text-sm leading-relaxed text-[#CBE0F5]">
                {subtitle}
              </div>
            </div>

            {action && <div className="shrink-0">{action}</div>}
          </div>

          {bottomSlot && <div className="mt-5">{bottomSlot}</div>}
        </div>
      </div>

      {/* Borde inferior difuminado en dither azul marino -> crema cálido #F3EFE6 */}
      <div
        aria-hidden="true"
        className="dither-navy-fade pointer-events-none h-7 w-full sm:h-9"
      />
    </section>
  );
}
