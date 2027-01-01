"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, Search, SlidersHorizontal } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { SparkTrigger } from "@/components/ui/SparkEffect";
import { EASE_OUT_QUINT } from "@/lib/motion";

const WORKFLOW_STAGES = [
  {
    title: "Descubre",
    subtitle: "Dónde se va cada euro",
    description:
      "Identifica al instante qué electrodomésticos disparan tu factura mensual y cuánto suma el consumo en stand-by, sin comprar medidores.",
    imageSrc: "/images/stage-descubre-pixel.jpg",
    imageAlt:
      "Nevera entreabierta iluminando una cocina oscura en estilo pixel-art duotono",
    Icon: Search,
  },
  {
    title: "Compara",
    subtitle: "Estimación frente a recibos",
    description:
      "Contrasta el gasto calculado de tus aparatos con tus facturas reales de luz y agua mes a mes para detectar picos a tiempo.",
    imageSrc: "/images/stage-compara-pixel.jpg",
    imageAlt:
      "Dos lavadoras lado a lado separadas por un rayo amarillo en estilo pixel-art duotono",
    Icon: BarChart3,
  },
  {
    title: "Ahorra",
    subtitle: "Cambios reales desde hoy",
    description:
      "Prueba escenarios «¿Y si...?» reduciendo usos o apagando el stand-by y comprueba cuánto dinero ahorras al mes y al año.",
    imageSrc: "/images/stage-ahorra-pixel.jpg",
    imageAlt:
      "Mano desenchufando una clavija con un pequeño rayo amarillo en estilo pixel-art duotono",
    Icon: SlidersHorizontal,
  },
] as const;

function StageHeaderImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[21/9] w-full overflow-hidden border-b border-[#7DD3FC]/18 bg-[#071324]">
      {!loaded && (
        <div
          aria-hidden="true"
          className="dither-placeholder-dark absolute inset-0"
        />
      )}
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={514}
        sizes="(max-width: 768px) 100vw, 360px"
        onLoad={() => setLoaded(true)}
        className={`pixel-art h-full w-full object-cover object-center transition-opacity duration-500 ease-[var(--ease-out-quint)] ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
      {/* Fusión inferior suave con el cuerpo de la tarjeta azul oscuro */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0B1B34] to-transparent"
      />
    </div>
  );
}

/**
 * Banda de cierre en azul oscuro de sección que se funde con degradado
 * hacia el crema #F3EFE6 por arriba y por abajo, sin cortes duros.
 */
export function WhySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="por-que"
      aria-labelledby="why-heading"
      className="relative bg-[#F3EFE6] py-16 sm:py-24"
    >
      {/* Fondo azul oscuro de sección con fundido superior e inferior hacia #F3EFE6 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(7, 19, 36, 0) 0%, rgba(7, 19, 36, 0.35) 5%, rgba(7, 19, 36, 0.85) 11%, #071324 18%, #071324 82%, rgba(7, 19, 36, 0.85) 89%, rgba(7, 19, 36, 0.35) 95%, rgba(7, 19, 36, 0) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-[#7DD3FC]/20 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="mb-2 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#BAE6FD]">
              <PixelBoltGlyph className="h-3.5 w-3 shrink-0" />
              <span>En tres pasos</span>
            </p>
            <h2
              id="why-heading"
              className="font-display text-2xl font-semibold tracking-[-0.025em] text-[#FFFDF8] sm:text-[32px]"
            >
              ¿Por qué hacemos esto?
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[#CBE0F5] sm:text-[15px]">
              Las facturas llegan tarde y sin desglose por aparato. Con
              WattCHome entiendes tu consumo en tres momentos claros, gratis y
              sin instalaciones.
            </p>
          </div>

          <SparkTrigger className="self-start lg:self-auto">
            <Link
              href="/primera-prueba"
              className="press-tactile inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[10px] bg-[#FDE047] px-6 text-sm font-semibold text-[#071324] shadow-[0_4px_14px_-4px_rgba(253,224,71,0.45)] hover:bg-[#FEF08A]"
            >
              <span>Probar el simulador</span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.9}
                aria-hidden="true"
              />
            </Link>
          </SparkTrigger>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
          {WORKFLOW_STAGES.map(
            ({ title, subtitle, description, imageSrc, imageAlt, Icon }, idx) => (
              <motion.article
                key={title}
                initial={prefersReducedMotion ? false : { y: 8 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: prefersReducedMotion ? 0.14 : 0.32,
                  delay: prefersReducedMotion ? 0 : idx * 0.05,
                  ease: EASE_OUT_QUINT,
                }}
                className="flex flex-col overflow-hidden rounded-[14px] border border-[#7DD3FC]/22 bg-[#0B1B34]/95 shadow-[var(--shadow-meter)]"
              >
                <StageHeaderImage src={imageSrc} alt={imageAlt} />

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#7DD3FC]/24 bg-[#071324] text-[#FDE047]">
                      <Icon
                        className="h-4 w-4"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                    <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[#FFFDF8]">
                      {title}
                    </h3>
                  </div>

                  <p className="mt-3 font-mono text-xs font-medium text-[#6EE7B7]">
                    {subtitle}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#D4E6FA]">
                    {description}
                  </p>
                </div>
              </motion.article>
            )
          )}
        </div>
      </div>
    </section>
  );
}
