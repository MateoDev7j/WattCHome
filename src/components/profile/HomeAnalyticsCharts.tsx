"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  formatEuro,
  formatKwh,
  type HomePeriodSummary,
} from "@/lib/calculator";

interface HomeAnalyticsChartsProps {
  /** Resumen del periodo activo (Diario, Semanal o Mensual) para distribución por categorías. */
  periodSummary: HomePeriodSummary;
  /** Resumen mensual fijo (30 días) para la curva de proyección mensual. */
  monthlySummary: HomePeriodSummary;
}

export interface CategoryBreakdownSlice {
  id: "cocina" | "climatizacion" | "lavado" | "entretenimiento" | "standby";
  label: string;
  cost: number;
  kwh: number;
  percent: number;
  /** Porcentaje redondeado entero garantizando suma exacta del 100 %. */
  displayPercent: number;
  color: string;
}

export function buildCategoryDistribution(
  summary: HomePeriodSummary
): CategoryBreakdownSlice[] {
  const buckets = {
    cocina: { kwh: 0, cost: 0 },
    climatizacion: { kwh: 0, cost: 0 },
    lavado: { kwh: 0, cost: 0 },
    entretenimiento: { kwh: 0, cost: 0 },
    standby: { kwh: 0, cost: 0 },
  };

  for (const device of summary.devices) {
    const activeCost = device.periodActiveKwh * summary.pricePerKwh;
    const standbyCost = device.periodStandbyKwh * summary.pricePerKwh;

    buckets.standby.kwh += device.periodStandbyKwh;
    buckets.standby.cost += standbyCost;

    switch (device.appliance.category) {
      case "cocina":
        buckets.cocina.kwh += device.periodActiveKwh;
        buckets.cocina.cost += activeCost;
        break;
      case "climatizacion":
        buckets.climatizacion.kwh += device.periodActiveKwh;
        buckets.climatizacion.cost += activeCost;
        break;
      case "lavado":
        buckets.lavado.kwh += device.periodActiveKwh;
        buckets.lavado.cost += activeCost;
        break;
      case "tecnologia":
      case "iluminacion":
      default:
        buckets.entretenimiento.kwh += device.periodActiveKwh;
        buckets.entretenimiento.cost += activeCost;
        break;
    }
  }

  const totalCost = Math.max(
    0,
    buckets.cocina.cost +
      buckets.climatizacion.cost +
      buckets.lavado.cost +
      buckets.entretenimiento.cost +
      buckets.standby.cost
  );

  const meta: ReadonlyArray<{
    id: CategoryBreakdownSlice["id"];
    label: string;
    color: string;
  }> = [
    { id: "cocina", label: "Cocina", color: "#0000CD" },
    { id: "climatizacion", label: "Climatización", color: "#0284C7" },
    { id: "lavado", label: "Lavado", color: "#0D9488" },
    { id: "entretenimiento", label: "Entretenimiento", color: "#4F46E5" },
    { id: "standby", label: "Stand-by", color: "#FFD700" },
  ];

  const rawSlices = meta.map((item) => {
    const entry = buckets[item.id];
    const exactPercent = totalCost > 0 ? (entry.cost / totalCost) * 100 : 0;
    return {
      ...item,
      cost: entry.cost,
      kwh: entry.kwh,
      percent: exactPercent,
      displayPercent: Math.round(exactPercent),
    };
  });

  if (totalCost > 0) {
    const roundedSum = rawSlices.reduce((acc, s) => acc + s.displayPercent, 0);
    const diff = 100 - roundedSum;
    if (diff !== 0) {
      let maxIdx = 0;
      for (let i = 1; i < rawSlices.length; i++) {
        if (rawSlices[i].percent > rawSlices[maxIdx].percent) {
          maxIdx = i;
        }
      }
      rawSlices[maxIdx] = {
        ...rawSlices[maxIdx],
        displayPercent: Math.max(0, rawSlices[maxIdx].displayPercent + diff),
      };
    }
  }

  return rawSlices;
}

export function HomeAnalyticsCharts({
  periodSummary,
  monthlySummary,
}: HomeAnalyticsChartsProps) {
  const [hoveredSliceId, setHoveredSliceId] = useState<
    CategoryBreakdownSlice["id"] | null
  >(null);
  const [selectedDay, setSelectedDay] = useState<number>(30);

  const slices = useMemo(
    () => buildCategoryDistribution(periodSummary),
    [periodSummary]
  );

  const activeSlice =
    slices.find((s) => s.id === hoveredSliceId) ?? null;

  // Geometría del donut SVG
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const donutArcs = useMemo(() => {
    let offset = 0;
    return slices.map((slice) => {
      const length = (slice.percent / 100) * circumference;
      const arc = {
        ...slice,
        dashArray: `${Math.max(0, length)} ${circumference}`,
        dashOffset: -offset,
      };
      offset += length;
      return arc;
    });
  }, [slices, circumference]);

  // Geometría de la curva de proyección mensual (días 1 a 30)
  const chartData = useMemo(() => {
    const dailyCost = monthlySummary.dailyAvgCost;
    const dailyKwh = monthlySummary.dailyAvgKwh;
    const accumulatedDay = Math.min(30, Math.max(1, monthlySummary.accumulatedDays));
    const maxCost = Math.max(1, dailyCost * 30);

    const w = 440;
    const h = 190;
    const padL = 46;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const xForDay = (day: number) => padL + ((day - 1) / 29) * innerW;
    const yForCost = (cost: number) => padT + innerH - (cost / maxCost) * innerH;

    const points = Array.from({ length: 30 }, (_, idx) => {
      const day = idx + 1;
      // Curva muy suave (ligera variación orgánica realista sobre la tendencia acumulada)
      const smoothFactor =
        day === 1 || day === 30
          ? 1
          : 1 + Math.sin((day / 30) * Math.PI * 2) * 0.025;
      const cost = Math.min(maxCost, dailyCost * day * smoothFactor);
      const kwh = dailyKwh * day * smoothFactor;
      return {
        day,
        cost: day === 30 ? monthlySummary.totalCost : cost,
        kwh: day === 30 ? monthlySummary.totalKwh : kwh,
        x: xForDay(day),
        y: yForCost(day === 30 ? monthlySummary.totalCost : cost),
      };
    });

    const actualPoints = points.filter((p) => p.day <= accumulatedDay);
    const projectedPoints = points.filter((p) => p.day >= accumulatedDay);

    const toLinePath = (pts: typeof points) =>
      pts
        .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(" ");

    const actualLine = toLinePath(actualPoints);
    const projectedLine = toLinePath(projectedPoints);

    const actualArea =
      actualPoints.length > 0
        ? `${actualLine} L ${actualPoints[actualPoints.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${actualPoints[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`
        : "";

    const fullArea = `${toLinePath(points)} L ${points[points.length - 1].x.toFixed(1)} ${(padT + innerH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;

    const todayPoint = points[accumulatedDay - 1];
    const endPoint = points[29];
    const inspectedPoint =
      points[Math.min(29, Math.max(0, selectedDay - 1))] ?? endPoint;

    return {
      w,
      h,
      padL,
      padT,
      innerH,
      innerW,
      maxCost,
      accumulatedDay,
      points,
      actualLine,
      projectedLine,
      actualArea,
      fullArea,
      todayPoint,
      endPoint,
      inspectedPoint,
      xForDay,
      yForCost,
    };
  }, [monthlySummary, selectedDay]);

  const hasDevices = periodSummary.devices.length > 0;

  return (
    <section
      id="graficas"
      aria-labelledby="analytics-heading"
      className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
            Resumen visual del consumo
          </span>
          <h2
            id="analytics-heading"
            className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl"
          >
            Distribución por categorías y proyección a 30 días
          </h2>
        </div>
        <p className="text-xs font-medium text-[#475569]">
          Interactúa con las categorías o los días para ver el detalle exacto.
        </p>
      </div>

      {!hasDevices ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#0A192F]/15 bg-[#FFFAF0] p-8 text-center">
          <p className="text-sm font-bold text-[#0A192F]">
            Añade electrodomésticos a Mi Hogar para activar las gráficas
            interactivas.
          </p>
          <p className="mt-1 text-xs text-[#475569]">
            En cuanto guardes al menos un aparato verás el reparto por
            categorías y la curva de proyección mensual.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* 1. Gráfica de Distribución por Categorías */}
          <div className="rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0]/85 p-5 lg:col-span-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0A192F] sm:text-base">
                Gasto por categoría ({periodSummary.period})
              </h3>
              <span className="rounded-xl bg-white px-2.5 py-1 text-[11px] font-bold text-[#0000CD] ring-1 ring-[#0A192F]/8">
                {formatEuro(periodSummary.totalCost)}
              </span>
            </div>

            <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row">
              {/* Donut SVG interactivo */}
              <div className="relative h-44 w-44 shrink-0">
                <svg
                  viewBox="0 0 160 160"
                  className="h-full w-full -rotate-90"
                  role="img"
                  aria-label="Gráfica circular de distribución por categorías"
                >
                  <circle
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="22"
                  />
                  {donutArcs.map((arc) => {
                    if (arc.percent <= 0) return null;
                    const isFocused = hoveredSliceId === arc.id;
                    return (
                      <motion.circle
                        key={arc.id}
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke={arc.color}
                        strokeWidth={isFocused ? 26 : 22}
                        strokeDasharray={arc.dashArray}
                        strokeDashoffset={arc.dashOffset}
                        initial={{ opacity: 0 }}
                        animate={{
                          opacity:
                            hoveredSliceId === null || isFocused ? 1 : 0.35,
                        }}
                        transition={{ duration: 0.25 }}
                        onMouseEnter={() => setHoveredSliceId(arc.id)}
                        onMouseLeave={() => setHoveredSliceId(null)}
                        onClick={() =>
                          setHoveredSliceId((prev) =>
                            prev === arc.id ? null : arc.id
                          )
                        }
                        className="cursor-pointer transition-all"
                      />
                    );
                  })}
                </svg>

                {/* Etiqueta central dinámica */}
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] font-bold text-[#475569]">
                    {activeSlice ? activeSlice.label : "Total"}
                  </span>
                  <span className="text-lg font-extrabold text-[#0A192F]">
                    {activeSlice
                      ? formatEuro(activeSlice.cost)
                      : formatEuro(periodSummary.totalCost)}
                  </span>
                  <span className="text-[11px] font-bold text-[#0000CD]">
                    {activeSlice
                      ? `${activeSlice.displayPercent} %`
                      : formatKwh(periodSummary.totalKwh)}
                  </span>
                </div>
              </div>

              {/* Leyenda interactiva */}
              <ul className="w-full space-y-2.5">
                {slices.map((slice) => {
                  const isFocused = hoveredSliceId === slice.id;
                  return (
                    <li
                      key={slice.id}
                      onMouseEnter={() => setHoveredSliceId(slice.id)}
                      onMouseLeave={() => setHoveredSliceId(null)}
                      onClick={() =>
                        setHoveredSliceId((prev) =>
                          prev === slice.id ? null : slice.id
                        )
                      }
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-2xl px-3 py-2 text-xs transition-colors ${
                        isFocused
                          ? "bg-white ring-1 ring-[#0000CD]/30 shadow-2xs"
                          : "bg-white/60 hover:bg-white"
                      }`}
                    >
                      <span className="flex items-center gap-2 font-bold text-[#0A192F]">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full ring-1 ring-[#0A192F]/15"
                          style={{ backgroundColor: slice.color }}
                        />
                        {slice.label}
                      </span>
                      <span className="font-semibold text-[#475569]">
                        <strong className="font-extrabold text-[#0A192F]">
                          {formatEuro(slice.cost)}
                        </strong>{" "}
                        ({slice.displayPercent} %)
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* 2. Gráfica de Proyección Mensual (Acumulado actual vs 30 días) */}
          <div className="rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0]/85 p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-[#0A192F] sm:text-base">
                  Proyección mensual acumulada
                </h3>
                <p className="text-[11px] text-[#475569]">
                  Acumulado actual (día {chartData.accumulatedDay}) frente a
                  estimación a 30 días
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] font-bold">
                <span className="flex items-center gap-1.5 text-[#0000CD]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0000CD]" />
                  Acumulado
                </span>
                <span className="flex items-center gap-1.5 text-[#0A192F]">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFD700] ring-1 ring-[#0A192F]/30" />
                  Proyección 30 d
                </span>
              </div>
            </div>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${chartData.w} ${chartData.h}`}
                className="h-48 w-full overflow-visible"
                role="img"
                aria-label="Curva de gasto acumulado actual frente a proyección a 30 días"
              >
                <defs>
                  <linearGradient id="wattActualGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0000CD" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#0000CD" stopOpacity="0.02" />
                  </linearGradient>
                  <linearGradient id="wattProjGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FFD700" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#FFD700" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Líneas horizontales guía */}
                {[0, 0.5, 1].map((ratio) => {
                  const y =
                    chartData.padT + chartData.innerH * (1 - ratio);
                  const val = chartData.maxCost * ratio;
                  return (
                    <g key={ratio}>
                      <line
                        x1={chartData.padL}
                        y1={y}
                        x2={chartData.w - 16}
                        y2={y}
                        stroke="#0A192F"
                        strokeOpacity="0.08"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={chartData.padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-[#475569] text-[10px] font-semibold"
                      >
                        {val.toFixed(0)}€
                      </text>
                    </g>
                  );
                })}

                {/* Área proyectada completa */}
                <path d={chartData.fullArea} fill="url(#wattProjGrad)" />
                {/* Área acumulada real */}
                {chartData.actualArea && (
                  <path d={chartData.actualArea} fill="url(#wattActualGrad)" />
                )}

                {/* Curva de proyección (discontinua dorada/oscura) */}
                {chartData.projectedLine && (
                  <path
                    d={chartData.projectedLine}
                    fill="none"
                    stroke="#D9A400"
                    strokeWidth="2.8"
                    strokeDasharray="6 5"
                    strokeLinecap="round"
                  />
                )}

                {/* Curva acumulada actual (sólida azul) */}
                {chartData.actualLine && (
                  <path
                    d={chartData.actualLine}
                    fill="none"
                    stroke="#0000CD"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                )}

                {/* Marcador del día actual */}
                <line
                  x1={chartData.todayPoint.x}
                  y1={chartData.padT}
                  x2={chartData.todayPoint.x}
                  y2={chartData.padT + chartData.innerH}
                  stroke="#0000CD"
                  strokeOpacity="0.35"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={chartData.todayPoint.x}
                  cy={chartData.todayPoint.y}
                  r="5"
                  fill="#0000CD"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                {/* Marcador de cierre de mes (Día 30) */}
                <circle
                  cx={chartData.endPoint.x}
                  cy={chartData.endPoint.y}
                  r="5.5"
                  fill="#FFD700"
                  stroke="#0A192F"
                  strokeWidth="2"
                />

                {/* Punto inspeccionado interactivamente */}
                <circle
                  cx={chartData.inspectedPoint.x}
                  cy={chartData.inspectedPoint.y}
                  r="7"
                  fill="none"
                  stroke="#0000CD"
                  strokeOpacity="0.4"
                  strokeWidth="2"
                />

                {/* Etiquetas del eje X */}
                {[1, 7, 15, 22, 30].map((day) => (
                  <text
                    key={day}
                    x={chartData.xForDay(day)}
                    y={chartData.h - 8}
                    textAnchor="middle"
                    className="fill-[#475569] text-[10px] font-bold"
                  >
                    Día {day}
                  </text>
                ))}
              </svg>
            </div>

            {/* Selector rápido de día para inspeccionar la curva */}
            <div className="mt-3 flex flex-col gap-2 rounded-2xl bg-white p-3 ring-1 ring-[#0A192F]/8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-lg bg-[#ADD8E6]/60 px-2 py-0.5 font-extrabold text-[#0A192F]">
                  Día {chartData.inspectedPoint.day}
                </span>
                <span className="font-bold text-[#0000CD]">
                  {formatEuro(chartData.inspectedPoint.cost)}
                </span>
                <span className="text-[#475569]">
                  ({formatKwh(chartData.inspectedPoint.kwh)})
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={selectedDay}
                onChange={(e) => setSelectedDay(Number(e.target.value))}
                aria-label="Inspeccionar día de la proyección mensual"
                className="w-full accent-[#0000CD] sm:w-36"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
