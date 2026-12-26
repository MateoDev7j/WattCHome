"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BrandMark } from "@/components/BrandMark";
import { GalaxySparksCanvas } from "@/components/home/GalaxySparksCanvas";

const USER_BENEFIT_STEPS = [
  {
    number: "1",
    title: "Descubre",
    subtitle: "Dónde se va cada euro",
    description:
      "Identifica al instante qué electrodomésticos disparan tu factura mensual y cuánto suma el consumo invisible en stand-by, sin comprar medidores.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-[#FFD700]"
        aria-hidden="true"
      >
        <circle
          cx="11"
          cy="11"
          r="6.5"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="m16 16 4.5 4.5M11 8v3l2 1.5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: "2",
    title: "Compara",
    subtitle: "Estimación frente a recibos",
    description:
      "Contrasta el gasto calculado de tus aparatos con tus facturas reales de luz y agua mes a mes para detectar picos anómalos a tiempo.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-[#ADD8E6]"
        aria-hidden="true"
      >
        <path
          d="M4 19h16M7 16V9m5 7V5m5 11v-4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    number: "3",
    title: "Ahorra",
    subtitle: "Cambios reales desde hoy",
    description:
      "Prueba escenarios «¿Y si...?» reduciendo usos o apagando el stand-by y descubre exactamente cuánto dinero ahorras al mes y al año.",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className="h-5 w-5 text-[#FFD700]"
        aria-hidden="true"
      >
        <path
          d="M13 3 6.5 13H12l-1 8 6.5-10H12l1-8Z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
] as const;

export function WhySection() {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="por-que"
      aria-labelledby="why-heading"
      className="py-2 sm:py-4"
    >
      <div
        ref={cardRef}
        className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-[#040714] via-[#07113A] to-[#0A192F] p-6 text-white shadow-[var(--shadow-apple-lg)] ring-1 ring-white/10 sm:p-9 lg:p-10"
      >
        {/* Nebulosas de espacio profundo idénticas al Hero */}
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#0000CD]/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-[#FFD700]/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute left-12 top-1/3 h-44 w-44 rounded-full bg-[#ADD8E6]/12 blur-3xl"
          aria-hidden="true"
        />

        {/* Efecto interactivo galaxia + rayos dorados detectando ratón/dedo */}
        <GalaxySparksCanvas containerRef={cardRef} />

        <div className="relative z-10">
          {/* Cabecera compacta unida visualmente a las 3 tarjetas */}
          <div className="flex flex-col gap-4 border-b border-white/15 pb-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-bold tracking-wide text-[#ADD8E6] backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#FFD700] shadow-[0_0_8px_#FFD700]" />
                <span>
                  Por qué <BrandMark variant="dark" className="text-xs" />
                </span>
              </span>
              <h2
                id="why-heading"
                className="mt-3 text-2xl font-extrabold tracking-tight text-white sm:text-4xl"
              >
                ¿Por qué hacemos esto?
              </h2>
              <p className="mt-2.5 text-[15px] leading-relaxed text-[#E2E8F0] sm:text-base">
                Las facturas llegan tarde y sin desglose por aparato. Con
                WattCHome entiendes tu consumo en tres pasos claros, gratis y
                sin instalaciones.
              </p>
            </div>

            <Link
              href="/primera-prueba"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-[#FFD700] px-5 py-3 text-sm font-extrabold text-[#0A192F] shadow-[0_10px_28px_-8px_rgba(255,215,0,0.65)] transition-transform duration-200 hover:scale-[1.02] hover:brightness-95 lg:self-auto"
            >
              <span>Probar el simulador</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>

          {/* 3 tarjetas orientadas al beneficio del usuario con entrada única al 28 % visible */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {USER_BENEFIT_STEPS.map((step, idx) => (
              <motion.article
                key={step.title}
                initial={
                  prefersReducedMotion ? false : { opacity: 0, y: 28 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.28 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.7,
                  delay: prefersReducedMotion ? 0 : idx * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between rounded-2xl border border-white/14 bg-white/[0.07] p-5 backdrop-blur-xs transition-colors hover:border-[#FFD700]/55"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-sm font-extrabold text-white">
                      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFD700] text-sm font-extrabold text-[#0A192F]">
                        {step.number}
                      </span>
                      <span className="text-lg tracking-tight">
                        {step.number}. {step.title}
                      </span>
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/10">
                      {step.icon}
                    </span>
                  </div>

                  <p className="mt-3 text-xs font-bold uppercase tracking-wider text-[#ADD8E6]">
                    {step.subtitle}
                  </p>
                  <p className="mt-2 text-[15px] leading-relaxed text-[#E2E8F0]">
                    {step.description}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
