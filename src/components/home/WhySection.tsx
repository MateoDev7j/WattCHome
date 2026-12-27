"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, BarChart3, Search, SlidersHorizontal } from "lucide-react";

const USER_BENEFIT_STEPS = [
  {
    number: "01",
    title: "Descubre",
    subtitle: "Dónde se va cada euro",
    description:
      "Identifica al instante qué electrodomésticos disparan tu factura mensual y cuánto suma el consumo en stand-by, sin comprar medidores.",
    Icon: Search,
  },
  {
    number: "02",
    title: "Compara",
    subtitle: "Estimación frente a recibos",
    description:
      "Contrasta el gasto calculado de tus aparatos con tus facturas reales de luz y agua mes a mes para detectar picos a tiempo.",
    Icon: BarChart3,
  },
  {
    number: "03",
    title: "Ahorra",
    subtitle: "Cambios reales desde hoy",
    description:
      "Prueba escenarios «¿Y si...?» reduciendo usos o apagando el stand-by y comprueba cuánto dinero ahorras al mes y al año.",
    Icon: SlidersHorizontal,
  },
] as const;

export function WhySection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="por-que" aria-labelledby="why-heading">
      <div className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col gap-4 border-b border-[#14181F]/8 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              id="why-heading"
              className="text-2xl font-medium tracking-[-0.02em] text-[#14181F] sm:text-[28px]"
            >
              ¿Por qué hacemos esto?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#4E5563] sm:text-[15px]">
              Las facturas llegan tarde y sin desglose por aparato. Con
              WattCHome entiendes tu consumo en tres pasos claros, gratis y sin
              instalaciones.
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#14181F] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#14181F]/90 active:scale-[0.98] lg:self-auto"
          >
            <span>Probar el simulador</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {USER_BENEFIT_STEPS.map(({ number, title, subtitle, description, Icon }, idx) => (
            <motion.article
              key={title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.36,
                delay: prefersReducedMotion ? 0 : idx * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex flex-col rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-medium tabular-nums text-[#B45309]">
                  {number}
                </span>
                <Icon
                  className="h-4 w-4 text-[#636A78]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </div>

              <h3 className="mt-3 text-lg font-medium tracking-[-0.01em] text-[#14181F]">
                {title}
              </h3>
              <p className="mt-1 text-xs font-medium text-[#636A78]">
                {subtitle}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4E5563]">
                {description}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
