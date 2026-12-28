"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import {
  AnimatedNumber,
  TactileSwitch,
} from "@/components/motion/MotionPrimitives";
import { EASE_EXIT, EASE_OUT_QUINT } from "@/lib/motion";

interface HeroInteractiveProps {
  applianceCount: number;
}

const SAMPLE_ITEMS = [
  {
    id: "termo",
    name: "Termo eléctrico (80 L)",
    usage: "Uso diario · 1.500 W",
    monthlyCost: 24.5,
    monthlyKwh: 163.3,
    highImpact: true,
  },
  {
    id: "horno",
    name: "Horno eléctrico",
    usage: "4 usos/sem · 2.000 W",
    monthlyCost: 9.0,
    monthlyKwh: 60.0,
    highImpact: false,
  },
  {
    id: "frigorifico",
    name: "Frigorífico combi",
    usage: "24 h/día · 55 W",
    monthlyCost: 5.94,
    monthlyKwh: 39.6,
    highImpact: false,
  },
] as const;

const STANDBY_MONTHLY_COST = 4.2;
const STANDBY_MONTHLY_KWH = 28.0;

function formatEur(value: number) {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)} €`;
}

function formatKwhNum(value: number) {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(value)} kWh`;
}

export function HeroInteractive({ applianceCount }: HeroInteractiveProps) {
  const [cutStandby, setCutStandby] = useState(false);

  const activeCost = SAMPLE_ITEMS.reduce((sum, i) => sum + i.monthlyCost, 0);
  const activeKwh = SAMPLE_ITEMS.reduce((sum, i) => sum + i.monthlyKwh, 0);
  const totalCost = activeCost + (cutStandby ? 0 : STANDBY_MONTHLY_COST);
  const totalKwh = activeKwh + (cutStandby ? 0 : STANDBY_MONTHLY_KWH);
  const standbySharePct = cutStandby
    ? 0
    : Math.round((STANDBY_MONTHLY_COST / totalCost) * 100);

  return (
    <section
      aria-label="Portada de WattCHome"
      className="space-y-6 pt-1 sm:space-y-7 sm:pt-3"
    >
      {/* Escenario principal con cielo pixel-art (sky-pixel.png) como protagonista */}
      <div className="sky-hero-bg relative overflow-hidden rounded-2xl border border-[#1E56A0]/25 shadow-[var(--shadow-float)]">
        {/* Velo direccional sutil para dar profundidad sin tapar las nubes ni el azul del cielo */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#071533]/40 via-[#0C2152]/12 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 flex min-h-[410px] flex-col justify-end p-4 sm:min-h-[470px] sm:p-8 lg:min-h-[510px] lg:justify-center lg:p-11">
          {/* Contenedor translúcido equilibrado que deja libre gran parte del cielo pixelado */}
          <div className="max-w-[540px] rounded-2xl border border-white/75 bg-[#F8FBFF]/84 p-5 shadow-[0_20px_48px_-16px_rgba(7,20,52,0.34)] backdrop-blur-md sm:p-8">
            <h1 className="font-display text-balance text-[34px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#091529] sm:text-[48px]">
              Entiende lo que gasta tu hogar, aparato a aparato
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-[1.6] text-[#283B54] sm:text-[17px]">
              Calcula el consumo real y el gasto oculto en stand-by de tus
              electrodomésticos en España, gratis y sin instalar sensores.
            </p>

            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/primera-prueba"
                className="press-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#0B6E5B] px-6 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(11,110,91,0.55)] hover:bg-[#085747] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] focus-visible:ring-offset-2 focus-visible:ring-offset-white sm:w-auto"
              >
                <span>Haz tu primera prueba</span>
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              <Link
                href="/catalogo"
                className="press-tactile inline-flex h-12 w-full items-center justify-center rounded-xl border border-[#091529]/16 bg-white/92 px-5 text-sm font-semibold text-[#091529] shadow-[var(--shadow-card)] hover:border-[#1E56A0]/45 hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E56A0] sm:w-auto"
              >
                Ver catálogo ({applianceCount})
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#091529]/12 pt-4 font-mono text-xs tabular-nums text-[#415673]">
              <span>Tarifa base 0,15 €/kWh</span>
              <span aria-hidden="true">·</span>
              <span>Sin hardware ni suscripciones</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tarjeta de lectura de ejemplo (Hogar medio) integrada debajo con textura de llamas azules */}
      <div className="flames-panel overflow-hidden rounded-2xl p-5 text-white sm:p-7">
        {/* Cabecera de lectura */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#7DD3FC]/20 pb-3.5">
          <div className="flex items-center gap-2.5">
            <span
              className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 ${
                cutStandby ? "bg-[#6EE7B7]" : "bg-[#FDE047]"
              }`}
              aria-hidden="true"
            />
            <span className="flames-text-shadow text-xs font-semibold tracking-[0.01em] text-[#E6F4FF] sm:text-sm">
              Lectura de ejemplo · Hogar medio
            </span>
          </div>
          <span className="flames-text-shadow font-mono text-[11px] font-medium tabular-nums text-[#BAE6FD]">
            230 V · 0,15 €/kWh · 30 días
          </span>
        </div>

        {/* Distribución horizontal en escritorio: lectura + control a la izquierda, desglose a la derecha */}
        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
          <div className="space-y-5 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-baseline gap-2.5">
                <span className="flames-text-shadow font-mono text-4xl font-semibold leading-none tracking-[-0.03em] text-white sm:text-[44px]">
                  <AnimatedNumber value={totalCost} formatter={formatEur} />
                </span>
                <span className="text-sm font-medium text-[#BAE6FD]">/ mes</span>
              </div>
              <p className="flames-text-shadow mt-2 font-mono text-xs tabular-nums text-[#D4ECFF]">
                <AnimatedNumber value={totalKwh} formatter={formatKwhNum} />{" "}
                estimados en 30 días
              </p>
            </div>

            {/* Reparto limpio en píldoras de telemetría (sin barra de carga genérica) */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-[#7DD3FC]/22 bg-[#06122E]/68 px-3.5 py-2.5 backdrop-blur-[2px]">
                <span className="block text-[11px] font-medium text-[#BAE6FD]">
                  Uso activo
                </span>
                <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums text-[#6EE7B7]">
                  {100 - standbySharePct} % · {formatEur(activeCost)}
                </span>
              </div>
              <div className="rounded-xl border border-[#7DD3FC]/22 bg-[#06122E]/68 px-3.5 py-2.5 backdrop-blur-[2px]">
                <span className="block text-[11px] font-medium text-[#BAE6FD]">
                  Stand-by
                </span>
                <span
                  className={`mt-0.5 block font-mono text-sm font-semibold tabular-nums transition-colors duration-200 ${
                    cutStandby ? "text-[#6EE7B7]" : "text-[#FDE047]"
                  }`}
                >
                  {standbySharePct} % ·{" "}
                  {cutStandby ? "0,00 €" : formatEur(STANDBY_MONTHLY_COST)}
                </span>
              </div>
            </div>

            {/* Conmutador físico de corte de stand-by */}
            <div className="flex items-center justify-between gap-3 rounded-xl border border-[#7DD3FC]/24 bg-[#06122E]/72 px-4 py-1.5 backdrop-blur-[2px]">
              <div className="min-w-0 flex-1 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={cutStandby ? "saved" : "prompt"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{
                      opacity: 0,
                      y: -4,
                      transition: { duration: 0.14, ease: EASE_EXIT },
                    }}
                    transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
                    className={`block text-xs font-semibold ${
                      cutStandby ? "text-[#6EE7B7]" : "text-[#F0F7FF]"
                    }`}
                  >
                    {cutStandby
                      ? "Ahorro anual estimado: 50,40 € (−10 %)"
                      : "Apagar stand-by en esta lectura"}
                  </motion.span>
                </AnimatePresence>
              </div>

              <TactileSwitch
                checked={cutStandby}
                onChange={() => setCutStandby((prev) => !prev)}
                ariaLabel="Simular apagado de stand-by en el ejemplo"
                tone="meter"
              />
            </div>
          </div>

          {/* Desglose por aparatos */}
          <ul className="divide-y divide-[#7DD3FC]/16 rounded-xl border border-[#7DD3FC]/20 bg-[#06122E]/62 px-4 backdrop-blur-[2px] lg:col-span-7">
            {SAMPLE_ITEMS.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">
                      {item.name}
                    </span>
                    {item.highImpact && (
                      <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-[#C93B2B]/85 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                        Alto consumo
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block font-mono text-[11px] text-[#BAE6FD]">
                    {item.usage}
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-white">
                  {formatEur(item.monthlyCost)}
                </span>
              </li>
            ))}

            <li className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <span
                  className={`text-sm font-semibold transition-colors duration-200 ${
                    cutStandby
                      ? "text-[#93C5FD]/65 line-through"
                      : "text-[#FDE047]"
                  }`}
                >
                  Consumo en stand-by
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-[#BAE6FD]">
                  Equipos en espera 24 h
                </span>
              </div>
              <span
                className={`shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums transition-colors duration-200 ${
                  cutStandby ? "text-[#6EE7B7]" : "text-[#FDE047]"
                }`}
              >
                {cutStandby ? "0,00 €" : formatEur(STANDBY_MONTHLY_COST)}
              </span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
