"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { HeroRetroPlayer } from "@/components/home/HeroRetroPlayer";
import {
  PixelArrowRight,
  PixelButton,
  PixelSwitch,
} from "@/components/ui/PixelButton";
import { SparkTrigger } from "@/components/ui/SparkEffect";
import { AnimatedNumber } from "@/components/motion/MotionPrimitives";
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
  const baseTotalCost = activeCost + STANDBY_MONTHLY_COST;
  const totalCost = activeCost + (cutStandby ? 0 : STANDBY_MONTHLY_COST);
  const totalKwh = activeKwh + (cutStandby ? 0 : STANDBY_MONTHLY_KWH);
  const standbySharePct = cutStandby
    ? 0
    : Math.round((STANDBY_MONTHLY_COST / totalCost) * 100);
  const standbyBaseSharePct = Math.round(
    (STANDBY_MONTHLY_COST / baseTotalCost) * 100
  );
  const standbyAnnualSavings = STANDBY_MONTHLY_COST * 12;

  return (
    <section
      aria-label="Portada de WattCHome"
      className="relative overflow-x-clip bg-[#F3EFE6]"
    >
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
        {/* Hero asimétrico: propuesta a la izquierda + reproductor de vídeo retro 16:9 a la derecha */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,5.3fr)_minmax(0,6.7fr)] lg:gap-8 xl:gap-10">
          <div>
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

            <div className="mt-7 flex flex-col gap-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
              <SparkTrigger className="inline-flex w-full sm:w-auto">
                <PixelButton
                  href="/primera-prueba"
                  variant="primary"
                  size="lg"
                  fullWidth
                  className="sm:w-auto"
                >
                  <span>Haz tu primera prueba</span>
                  <PixelArrowRight />
                </PixelButton>
              </SparkTrigger>

              <PixelButton
                href="/catalogo"
                variant="secondary"
                size="lg"
                fullWidth
                className="sm:w-auto"
              >
                <span>Ver catálogo ({applianceCount})</span>
              </PixelButton>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#7DD3FC]/18 pt-4 font-mono text-xs tabular-nums text-[#9CC0E2]">
              <span className="text-[#6EE7B7]">Cálculo instantáneo</span>
              <span aria-hidden="true">·</span>
              <span>Sin hardware ni suscripciones</span>
            </div>
          </div>

          {/* Panel derecho: reproductor de vídeo retro 16:9 de WattCHome */}
          <div className="w-full">
            <HeroRetroPlayer />
          </div>
        </div>

        {/* Factura de lectura de ejemplo en papel crema con perforación pixel y sombra dura amarilla */}
        <div className="mt-8 pb-2 pr-1.5 sm:mt-10 sm:pr-2">
          <div className="receipt-paper-home px-3.5 py-4 sm:px-6 sm:py-5">
            {/* Cabecera de factura */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-dashed border-[#B8C1CC] pb-3.5">
              <div className="flex items-center gap-2">
                <PixelBoltGlyph
                  className="h-4 w-3.5 shrink-0"
                  fill="#F6D54A"
                  outline="#0B1324"
                />
                <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#0D192B] sm:text-[13px]">
                  Lectura de ejemplo
                </span>
              </div>
              <span className="font-retro-mono text-[11px] font-medium tabular-nums text-[#4E5E70] sm:text-xs">
                230 V · 0,15 €/kWh · 30 días
              </span>
            </div>

            {/* Distribución horizontal en escritorio con separador vertical punteado; apilada en móvil */}
            <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-0">
              <div className="flex flex-col justify-between gap-5 lg:col-span-5 lg:pr-8">
                <div className="space-y-5">
                  <div>
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-retro-mono text-[36px] font-bold leading-none tracking-[-0.03em] text-[#0D192B] tabular-nums sm:text-[42px]">
                        <AnimatedNumber value={totalCost} formatter={formatEur} />
                      </span>
                      <span className="text-sm font-semibold text-[#1E2E42]">
                        / mes
                      </span>
                    </div>
                    <p className="mt-2 font-retro-mono text-xs tabular-nums text-[#546476]">
                      <AnimatedNumber
                        value={totalKwh}
                        formatter={formatKwhNum}
                      />{" "}
                      estimados en 30 días
                    </p>
                  </div>

                  {/* Líneas de recibo separadas por puntos finos */}
                  <dl className="divide-y divide-dotted divide-[#BCC5D0] border-y border-dotted border-[#BCC5D0] text-sm">
                    <div className="flex items-baseline justify-between gap-3 py-3">
                      <dt className="text-[13px] font-medium text-[#152438] sm:text-sm">
                        Uso activo ({100 - standbySharePct} %)
                      </dt>
                      <dd className="shrink-0 whitespace-nowrap font-retro-mono text-sm font-bold tabular-nums text-[#0E7A50]">
                        {formatEur(activeCost)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 py-3">
                      <dt
                        className={`text-[13px] font-medium transition-opacity duration-200 sm:text-sm ${
                          cutStandby
                            ? "text-[#546476] line-through opacity-65"
                            : "text-[#152438]"
                        }`}
                      >
                        Stand-by ({standbySharePct} %)
                      </dt>
                      <dd
                        className={`shrink-0 whitespace-nowrap font-retro-mono text-sm font-bold tabular-nums transition-colors duration-200 ${
                          cutStandby ? "text-[#0E7A50]" : "text-[#B86A0B]"
                        }`}
                      >
                        {cutStandby ? "0,00 €" : formatEur(STANDBY_MONTHLY_COST)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Interruptor pixel de corte de stand-by */}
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
                        className={`block text-xs font-semibold sm:text-[13px] ${
                          cutStandby ? "text-[#0E7A50]" : "text-[#152438]"
                        }`}
                      >
                        {cutStandby
                          ? `Ahorro anual estimado: ${formatEur(standbyAnnualSavings)} (−${standbyBaseSharePct} %)`
                          : "Apagar stand-by en esta lectura"}
                      </motion.span>
                    </AnimatePresence>
                  </div>

                  <PixelSwitch
                    checked={cutStandby}
                    onChange={() => setCutStandby((prev) => !prev)}
                    ariaLabel="Apagar stand-by en esta lectura"
                  />
                </div>
              </div>

              {/* Desglose por aparatos con separador vertical punteado en escritorio */}
              <ul className="divide-y divide-dotted divide-[#BCC5D0] border-t border-dotted border-[#BCC5D0] pt-2 lg:col-span-7 lg:border-l-2 lg:border-t-0 lg:border-dotted lg:border-[#B8C1CC] lg:pl-8 lg:pt-0">
                {SAMPLE_ITEMS.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="text-sm font-bold text-[#0D192B]">
                          {item.name}
                        </span>
                        {item.highImpact && (
                          <span className="badge-high-pixel">Alto consumo</span>
                        )}
                      </div>
                      <span className="mt-0.5 block font-retro-mono text-[11px] text-[#546476]">
                        {item.usage}
                      </span>
                    </div>
                    <span className="shrink-0 whitespace-nowrap font-retro-mono text-sm font-bold tabular-nums text-[#0D192B]">
                      {formatEur(item.monthlyCost)}
                    </span>
                  </li>
                ))}

                <li
                  className={`flex items-center justify-between gap-3 py-3 last:pb-1 transition-opacity duration-200 ${
                    cutStandby ? "opacity-60" : "opacity-100"
                  }`}
                >
                  <div className="min-w-0">
                    <span
                      className={`text-sm font-bold transition-colors duration-200 ${
                        cutStandby
                          ? "text-[#546476] line-through"
                          : "text-[#B86A0B]"
                      }`}
                    >
                      Consumo en stand-by
                    </span>
                    <span
                      className={`mt-0.5 block font-retro-mono text-[11px] text-[#546476] ${
                        cutStandby ? "line-through" : ""
                      }`}
                    >
                      Equipos en espera 24 h
                    </span>
                  </div>
                  <span
                    className={`shrink-0 whitespace-nowrap font-retro-mono text-sm font-bold tabular-nums transition-colors duration-200 ${
                      cutStandby ? "text-[#0E7A50]" : "text-[#B86A0B]"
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
