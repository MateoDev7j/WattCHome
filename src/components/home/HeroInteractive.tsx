"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { SparkTrigger } from "@/components/ui/SparkEffect";
import {
  AnimatedNumber,
  TactileSwitch,
} from "@/components/motion/MotionPrimitives";
import { useAuth } from "@/context/AuthContext";
import { DEFAULT_PRICE_PER_KWH, formatPricePerKwh } from "@/lib/calculator";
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
  const { homeState } = useAuth();
  const [cutStandby, setCutStandby] = useState(false);

  const currentTariff =
    homeState.profile.pricePerKwh > 0
      ? homeState.profile.pricePerKwh
      : DEFAULT_PRICE_PER_KWH;

  const activeCost = SAMPLE_ITEMS.reduce((sum, i) => sum + i.monthlyCost, 0);
  const activeKwh = SAMPLE_ITEMS.reduce((sum, i) => sum + i.monthlyKwh, 0);
  const totalCost = activeCost + (cutStandby ? 0 : STANDBY_MONTHLY_COST);
  const totalKwh = activeKwh + (cutStandby ? 0 : STANDBY_MONTHLY_KWH);
  const standbySharePct = cutStandby
    ? 0
    : Math.round((STANDBY_MONTHLY_COST / totalCost) * 100);

  return (
    <section aria-label="Portada de WattCHome" className="relative bg-[#F3EFE6]">
      {/* Fondo azul oscuro de sección que se funde con degradado hacia el crema #F3EFE6 sin cortes duros */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[92%] sm:h-[88%]"
        style={{
          background:
            "linear-gradient(180deg, #071324 0%, #071324 58%, rgba(7, 19, 36, 0.88) 70%, rgba(7, 19, 36, 0.48) 82%, rgba(7, 19, 36, 0.14) 92%, rgba(7, 19, 36, 0) 100%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-6 pt-8 sm:px-6 sm:pt-12 lg:px-8 lg:pt-14">
        {/* Hero asimétrico: propuesta a la izquierda + contador eléctrico dither/pixel a la derecha */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <div className="badge-pixel badge-inicio">
              <PixelBoltGlyph
                className="h-3.5 w-3 shrink-0"
                fill="#F6D54A"
                outline="#141824"
              />
              <span>Tarifa base</span>
              <strong className="badge-cifra">
                {formatPricePerKwh(currentTariff)}
              </strong>
              <span aria-hidden="true">·</span>
              <span>España</span>
            </div>

            <h1 className="font-display mt-5 text-balance text-[34px] font-semibold leading-[1.04] tracking-[-0.035em] text-[#FFFDF8] sm:text-[48px]">
              Entiende lo que gasta tu hogar, aparato a aparato
            </h1>

            <p className="mt-4 max-w-xl text-[15px] leading-[1.65] text-[#CBE0F5] sm:text-[17px]">
              Calcula el consumo real y el gasto oculto en stand-by de tus
              electrodomésticos en España, gratis y sin instalar sensores.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <SparkTrigger className="w-full sm:w-auto">
                <Link
                  href="/primera-prueba"
                  className="press-tactile inline-flex h-12 w-full items-center justify-center gap-2 rounded-[10px] bg-[#0D7D67] px-6 text-sm font-semibold text-white shadow-[0_4px_14px_-4px_rgba(13,125,103,0.55)] hover:bg-[#0B6E5B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071324] sm:w-auto"
                >
                  <span>Haz tu primera prueba</span>
                  <ArrowRight
                    className="h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </SparkTrigger>

              <Link
                href="/catalogo"
                className="press-tactile inline-flex h-12 w-full items-center justify-center rounded-[10px] border border-[#93C5FD]/30 bg-[#0D213D]/85 px-6 text-sm font-semibold text-[#FFFDF8] hover:border-[#6EE7B7]/55 hover:bg-[#122B4E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6EE7B7] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071324] sm:w-auto"
              >
                Ver catálogo ({applianceCount})
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#7DD3FC]/18 pt-4 font-mono text-xs tabular-nums text-[#9CC0E2]">
              <span className="text-[#6EE7B7]">Cálculo instantáneo</span>
              <span aria-hidden="true">·</span>
              <span>Sin hardware ni suscripciones</span>
            </div>
          </div>

          {/* Panel derecho: contador eléctrico / cuadro de diferenciales dither/pixel precargado */}
          <div className="lg:col-span-5">
            <div className="dither-placeholder-dark relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[14px] border border-[#7DD3FC]/22 bg-[#071324] shadow-[var(--shadow-meter)] lg:ml-auto lg:mr-0 lg:max-w-[400px]">
              <Image
                src="/images/hero-meter-pixel.jpg"
                alt="Primer plano en estilo pixel-art de un contador eléctrico y cuadro de diferenciales con dígitos iluminados en amarillo"
                width={1000}
                height={1250}
                priority
                sizes="(max-width: 1024px) 92vw, 400px"
                className="pixel-art h-full w-full object-cover object-center"
              />
              {/* Fusión suave perimetral hacia el azul oscuro de la sección */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(7, 19, 36, 0.22) 0%, transparent 24%, transparent 72%, rgba(7, 19, 36, 0.72) 100%)",
                }}
              />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-[10px] border border-[#7DD3FC]/22 bg-[#07142E]/82 px-3 py-2 backdrop-blur-[2px]">
                <span className="font-mono text-[11px] font-medium text-[#E2F1FF]">
                  Cuadro eléctrico · 230 V
                </span>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-[#FDE047]">
                  kWh
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tarjeta de lectura de ejemplo: textura de llamas solo en bordes + capa azul oscuro 80 % tras cifras */}
        <div className="flames-panel-framed mt-8 overflow-hidden rounded-[14px] p-2.5 text-white sm:mt-10 sm:p-3.5">
          <div className="rounded-[10px] border border-[#7DD3FC]/18 bg-[#07142E]/80 p-4 shadow-[0_0_24px_rgba(7,20,46,0.7)] sm:p-6">
            {/* Cabecera de lectura */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#7DD3FC]/20 pb-3.5">
              <div className="flex items-center gap-2">
                <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
                <span className="text-xs font-semibold uppercase tracking-[0.04em] text-[#F0F7FF] sm:text-sm">
                  Lectura de ejemplo
                </span>
              </div>
              <span className="font-mono text-[11px] font-medium tabular-nums text-[#BAE6FD]">
                230 V · 0,15 €/kWh · 30 días
              </span>
            </div>

            {/* Distribución horizontal en escritorio: lectura + control a la izquierda, desglose a la derecha */}
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-8">
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-4xl font-semibold leading-none tracking-[-0.03em] text-white sm:text-[44px]">
                      <AnimatedNumber value={totalCost} formatter={formatEur} />
                    </span>
                    <span className="text-sm font-medium text-[#BAE6FD]">
                      / mes
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#D4ECFF]">
                    <AnimatedNumber
                      value={totalKwh}
                      formatter={formatKwhNum}
                    />{" "}
                    estimados en 30 días
                  </p>
                </div>

                {/* Líneas de recibo dentro de la misma tarjeta (sin mini cajas KPI) */}
                <dl className="divide-y divide-dotted divide-[#7DD3FC]/30 border-y border-dashed border-[#7DD3FC]/25 text-sm">
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="text-xs text-[#D4ECFF] sm:text-sm">
                      Uso activo ({100 - standbySharePct} %)
                    </dt>
                    <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums text-[#6EE7B7]">
                      {formatEur(activeCost)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt
                      className={`text-xs transition-colors duration-200 sm:text-sm ${
                        cutStandby
                          ? "text-[#93C5FD]/65 line-through"
                          : "text-[#D4ECFF]"
                      }`}
                    >
                      Stand-by ({standbySharePct} %)
                    </dt>
                    <dd
                      className={`shrink-0 whitespace-nowrap font-mono text-sm font-semibold tabular-nums transition-colors duration-200 ${
                        cutStandby ? "text-[#6EE7B7]" : "text-[#FDE047]"
                      }`}
                    >
                      {cutStandby ? "0,00 €" : formatEur(STANDBY_MONTHLY_COST)}
                    </dd>
                  </div>
                </dl>

                {/* Conmutador físico de corte de stand-by */}
                <div className="flex items-center justify-between gap-3 pt-1">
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

              {/* Desglose por aparatos como líneas de recibo */}
              <ul className="divide-y divide-dotted divide-[#7DD3FC]/25 border-t border-dashed border-[#7DD3FC]/25 pt-2 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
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
                          <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-[6px] bg-[#C93B2B]/90 px-2 py-0.5 text-[11px] font-semibold text-white">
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
        </div>
      </div>
    </section>
  );
}
