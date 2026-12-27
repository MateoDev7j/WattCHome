"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

interface HeroInteractiveProps {
  applianceCount: number;
}

const SAMPLE_ITEMS = [
  {
    id: "termo",
    name: "Termo eléctrico (80 L)",
    usage: "Uso diario",
    monthlyCost: 24.5,
    monthlyKwh: 163.3,
    highImpact: true,
  },
  {
    id: "horno",
    name: "Horno eléctrico",
    usage: "4 usos/sem",
    monthlyCost: 9.0,
    monthlyKwh: 60.0,
    highImpact: false,
  },
  {
    id: "frigorifico",
    name: "Frigorífico combi",
    usage: "24 h/día",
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
      className="grid grid-cols-1 items-center gap-8 pt-2 sm:pt-6 lg:grid-cols-12 lg:gap-12"
    >
      {/* Columna izquierda: titular específico y dos acciones claras sobre espacio sereno */}
      <div className="lg:col-span-6">
        <h1 className="text-4xl font-medium leading-[1.06] tracking-[-0.03em] text-[#14181F] sm:text-[52px]">
          Entiende lo que gasta tu hogar, aparato a aparato
        </h1>

        <p className="mt-5 max-w-lg text-[17px] leading-[1.55] text-[#4E5563] sm:text-lg">
          Calcula el consumo real y el gasto oculto en stand-by de tus
          electrodomésticos en España, gratis y sin instalar sensores.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            href="/primera-prueba"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2]"
          >
            <span>Haz tu primera prueba</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>

          <Link
            href="/catalogo"
            className="inline-flex h-12 items-center rounded-lg border border-[#14181F]/14 bg-white px-5 text-sm font-medium text-[#14181F] shadow-[var(--shadow-card)] transition-[background-color,border-color] duration-150 hover:border-[#14181F]/24 hover:bg-[#F0EEE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            Ver catálogo ({applianceCount})
          </Link>
        </div>

        <p className="mt-6 font-mono text-xs tabular-nums text-[#636A78]">
          Tarifa de referencia 0,15 €/kWh · Sin hardware ni suscripciones
        </p>
      </div>

      {/* Columna derecha: Momento visual del producto — Visor de contador doméstico */}
      <div className="lg:col-span-6">
        <div className="rounded-2xl border border-[#14181F]/12 bg-[#14181F] p-5 text-[#F7F6F2] shadow-[var(--shadow-float)] sm:p-6">
          {/* Cabecera del contador */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full bg-[#E08E0B]"
                aria-hidden="true"
              />
              <span className="text-xs font-medium text-[#E5E7EB]">
                Lectura de ejemplo · Hogar medio
              </span>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#9CA3AF]">
              0,15 €/kWh · 30 días
            </span>
          </div>

          {/* Cifra principal del contador */}
          <div className="mt-5 flex flex-wrap items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-3xl font-medium leading-none tracking-[-0.02em] tabular-nums text-[#F7F6F2] sm:text-4xl">
                {formatEur(totalCost)}
              </span>
              <span className="text-sm text-[#9CA3AF]">/ mes</span>
            </div>
            <span className="font-mono text-xs tabular-nums text-[#9CA3AF]">
              {formatKwhNum(totalKwh)}
            </span>
          </div>

          {/* Barra de proporción activo vs stand-by */}
          <div className="mt-4">
            <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-[#3B82F6] transition-[width] duration-300"
                style={{ width: `${100 - standbySharePct}%` }}
              />
              {standbySharePct > 0 && (
                <div
                  className="h-full bg-[#E08E0B] transition-[width] duration-300"
                  style={{ width: `${standbySharePct}%` }}
                />
              )}
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#9CA3AF]">
              <span>Uso activo ({100 - standbySharePct} %)</span>
              <span className="font-mono tabular-nums text-[#F59E0B]">
                Stand-by ({standbySharePct} %)
              </span>
            </div>
          </div>

          {/* Desglose de aparatos (sin colisiones ni solapes en 390px) */}
          <ul className="mt-5 divide-y divide-white/8 border-t border-white/10">
            {SAMPLE_ITEMS.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-[#F7F6F2]">
                      {item.name}
                    </span>
                    {item.highImpact && (
                      <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-[#CE2C24]/20 px-1.5 py-0.5 text-[11px] font-medium text-[#FCA5A5]">
                        Alto consumo
                      </span>
                    )}
                  </div>
                  <span className="mt-0.5 block text-xs text-[#9CA3AF]">
                    {item.usage}
                  </span>
                </div>
                <span className="shrink-0 whitespace-nowrap font-mono text-sm font-medium tabular-nums text-[#F7F6F2]">
                  {formatEur(item.monthlyCost)}
                </span>
              </li>
            ))}

            <li className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <span
                  className={`text-sm font-medium transition-colors duration-150 ${
                    cutStandby ? "text-[#6B7280] line-through" : "text-[#F59E0B]"
                  }`}
                >
                  Consumo en stand-by
                </span>
                <span className="mt-0.5 block text-xs text-[#9CA3AF]">
                  Equipos en espera 24 h
                </span>
              </div>
              <span
                className={`shrink-0 whitespace-nowrap font-mono text-sm font-medium tabular-nums transition-colors duration-150 ${
                  cutStandby ? "text-[#4ADE80]" : "text-[#F59E0B]"
                }`}
              >
                {cutStandby ? "0,00 €" : formatEur(STANDBY_MONTHLY_COST)}
              </span>
            </li>
          </ul>

          {/* Micro-interacción útil: simular apagado de stand-by */}
          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-white/[0.05] px-3.5 py-2.5 ring-1 ring-white/8">
            <span className="text-xs text-[#E5E7EB]">
              {cutStandby
                ? "Ahorro anual estimado: 50,40 €"
                : "Apagar stand-by en esta lectura"}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={cutStandby}
              aria-label="Simular apagado de stand-by en el ejemplo"
              onClick={() => setCutStandby((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#93C5FD] ${
                cutStandby ? "bg-[#15803D]" : "bg-white/20"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
                  cutStandby ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
