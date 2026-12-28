"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, Search, SlidersHorizontal } from "lucide-react";
import { EASE_OUT_QUINT } from "@/lib/motion";

const WORKFLOW_STAGES = [
  {
    title: "Descubre",
    subtitle: "Dónde se va cada euro",
    description:
      "Identifica al instante qué electrodomésticos disparan tu factura mensual y cuánto suma el consumo en stand-by, sin comprar medidores.",
    Icon: Search,
  },
  {
    title: "Compara",
    subtitle: "Estimación frente a recibos",
    description:
      "Contrasta el gasto calculado de tus aparatos con tus facturas reales de luz y agua mes a mes para detectar picos a tiempo.",
    Icon: BarChart3,
  },
  {
    title: "Ahorra",
    subtitle: "Cambios reales desde hoy",
    description:
      "Prueba escenarios «¿Y si...?» reduciendo usos o apagando el stand-by y comprueba cuánto dinero ahorras al mes y al año.",
    Icon: SlidersHorizontal,
  },
] as const;

/**
 * Banda comprometida de cierre sobre textura pixel-art de llamas azules
 * que mantiene máxima legibilidad y reemplaza la superficie negra lisa.
 */
export function WhySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="por-que" aria-labelledby="why-heading">
      <div className="flames-panel overflow-hidden rounded-2xl p-6 text-white sm:p-9">
        <div className="flex flex-col gap-5 border-b border-[#7DD3FC]/20 pb-7 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="why-heading"
              className="flames-text-shadow font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-[32px]"
            >
              ¿Por qué hacemos esto?
            </h2>
            <p className="flames-text-shadow mt-2.5 text-sm leading-relaxed text-[#D7ECFF] sm:text-[15px]">
              Las facturas llegan tarde y sin desglose por aparato. Con
              WattCHome entiendes tu consumo en tres momentos claros, gratis y
              sin instalaciones.
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="press-tactile inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-xl bg-[#FDE047] px-5 text-sm font-semibold text-[#07142E] shadow-[0_8px_22px_-8px_rgba(253,224,71,0.55)] hover:bg-[#FEF08A] lg:self-auto"
          >
            <span>Probar el simulador</span>
            <ArrowRight
              className="h-4 w-4"
              strokeWidth={1.9}
              aria-hidden="true"
            />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 divide-y divide-[#7DD3FC]/18 md:grid-cols-3 md:divide-x md:divide-y-0">
          {WORKFLOW_STAGES.map(({ title, subtitle, description, Icon }, idx) => (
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
              className="flex flex-col py-6 first:pt-0 last:pb-0 md:px-6 md:py-1 md:first:pl-0 md:last:pr-0"
            >
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#06122E]/72 text-[#FDE047] ring-1 ring-[#7DD3FC]/26">
                  <Icon
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </span>
                <h3 className="flames-text-shadow font-display text-lg font-semibold tracking-[-0.015em] text-white">
                  {title}
                </h3>
              </div>

              <p className="flames-text-shadow mt-2.5 font-mono text-xs font-medium text-[#6EE7B7]">
                {subtitle}
              </p>
              <p className="flames-text-shadow mt-2 text-sm leading-relaxed text-[#DBEAFE]">
                {description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
