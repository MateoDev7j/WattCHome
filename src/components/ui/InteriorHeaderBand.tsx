import type { ReactNode } from "react";
import { PixelBoltGlyph } from "@/components/BrandMark";

interface InteriorHeaderBandProps {
  title: string;
  subtitle: ReactNode;
  eyebrow?: string;
  action?: ReactNode;
  bottomSlot?: ReactNode;
  /** Fondo inferior hacia el que se funde la banda superior de cabecera. */
  surface?: "cream" | "navy" | "deep";
}

/**
 * Banda de cabecera azul marino con difuminado/dither estilo Inicio
 * fundiéndose hacia la superficie inferior de la vista.
 */
export function InteriorHeaderBand({
  title,
  subtitle,
  eyebrow,
  action,
  bottomSlot,
  surface = "cream",
}: InteriorHeaderBandProps) {
  const isDarkSurface = surface === "navy" || surface === "deep";
  const targetHex =
    surface === "deep" ? "#050E1C" : surface === "navy" ? "#071324" : "#F3EFE6";

  return (
    <section className="relative" style={{ backgroundColor: targetHex }}>
      <div className="interior-header-glow relative text-[#F7F3E8]">
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-6 pt-7 sm:px-6 sm:pb-8 sm:pt-9 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              {eyebrow && (
                <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#BAE6FD]">
                  <PixelBoltGlyph
                    className="h-3.5 w-3 shrink-0"
                    fill="#F6D54A"
                    outline="#071324"
                  />
                  <span>{eyebrow}</span>
                </p>
              )}
              <h1 className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#F7F3E8] sm:text-4xl">
                {title}
              </h1>
              <div className="mt-2 max-w-2xl text-sm leading-relaxed text-[#B8CEE6]">
                {subtitle}
              </div>
            </div>

            {action && <div className="shrink-0">{action}</div>}
          </div>

          {bottomSlot && <div className="mt-5">{bottomSlot}</div>}
        </div>

        {/* Fundido suave de la banda superior hacia el fondo de la vista (sin cubrir el contenido) */}
        {isDarkSurface && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-10"
            style={{
              background: `linear-gradient(180deg, transparent 0%, ${targetHex} 100%)`,
            }}
          />
        )}
      </div>

      {!isDarkSurface && (
        <div
          aria-hidden="true"
          className="dither-navy-fade pointer-events-none h-7 w-full sm:h-9"
        />
      )}
    </section>
  );
}
