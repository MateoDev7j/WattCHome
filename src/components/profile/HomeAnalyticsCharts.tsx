"use client";

import { useMemo, useState } from "react";
import {
  formatDecimalEs,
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
    { id: "cocina", label: "Cocina", color: "#1D4ED8" },
    { id: "climatizacion", label: "Climatización", color: "#4E5563" },
    { id: "lavado", label: "Lavado", color: "#636A78" },
    { id: "entretenimiento", label: "Entretenimiento", color: "#9CA3AF" },
    { id: "standby", label: "Stand-by", color: "#E08E0B" },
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
  const [selectedDay, setSelectedDay] = useState<number>(30);

  const slices = useMemo(
    () =>
      [...buildCategoryDistribution(periodSummary)].sort(
        (a, b) => b.cost - a.cost
      ),
    [periodSummary]
  );

  const topSliceId = slices[0]?.cost ? slices[0].id : null;

  // Curva principal de proyección mensual (días 1 a 30)
  const chartData = useMemo(() => {
    const dailyCost = monthlySummary.dailyAvgCost;
    const dailyKwh = monthlySummary.dailyAvgKwh;
    const accumulatedDay = Math.min(
      30,
      Math.max(1, monthlySummary.accumulatedDays)
    );
    const maxCost = Math.max(1, dailyCost * 30);

    const w = 560;
    const h = 230;
    const padL = 52;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const xForDay = (day: number) => padL + ((day - 1) / 29) * innerW;
    const yForCost = (cost: number) =>
      padT + innerH - (cost / maxCost) * innerH;

    const points = Array.from({ length: 30 }, (_, idx) => {
      const day = idx + 1;
      const smoothFactor =
        day === 1 || day === 30
          ? 1
          : 1 + Math.sin((day / 30) * Math.PI * 2) * 0.02;
      const cost =
        day === 30
          ? monthlySummary.totalCost
          : Math.min(maxCost, dailyCost * day * smoothFactor);
      const kwh =
        day === 30 ? monthlySummary.totalKwh : dailyKwh * day * smoothFactor;
      return {
        day,
        cost,
        kwh,
        x: xForDay(day),
        y: yForCost(cost),
      };
    });

    const actualPoints = points.filter((p) => p.day <= accumulatedDay);
    const projectedPoints = points.filter((p) => p.day >= accumulatedDay);

    const toLinePath = (pts: typeof points) =>
      pts
        .map(
          (p, idx) =>
            `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
        )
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
      maxCost,
      accumulatedDay,
      actualLine,
      projectedLine,
      actualArea,
      fullArea,
      todayPoint,
      endPoint,
      inspectedPoint,
      xForDay,
    };
  }, [monthlySummary, selectedDay]);

  const hasDevices = periodSummary.devices.length > 0;

  return (
    <section
      id="graficas"
      aria-labelledby="analytics-heading"
      className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="analytics-heading"
            className="text-xl font-medium tracking-[-0.015em] text-[#14181F]"
          >
            Proyección a 30 días y reparto por categorías
          </h2>
          <p className="mt-1 text-sm text-[#4E5563]">
            Evolución acumulada frente a la estimación mensual y peso de cada
            bloque
          </p>
        </div>
      </div>

      {!hasDevices ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#14181F]/16 bg-[#F7F6F2] p-8 text-center">
          <p className="text-sm font-medium text-[#14181F]">
            Añade electrodomésticos para activar las gráficas de consumo
          </p>
          <p className="mt-1 text-xs text-[#636A78]">
            En cuanto guardes al menos un aparato verás la curva mensual y el
            reparto por categorías
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Gráfica principal (2/3): Curva de proyección mensual */}
          <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-medium text-[#14181F]">
                  Curva de gasto acumulado
                </h3>
                <p className="mt-0.5 text-xs text-[#636A78]">
                  Día {chartData.accumulatedDay} registrado frente a cierre a 30
                  días
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#4E5563]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#1D4ED8]" />
                  Acumulado
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E08E0B]" />
                  Proyección
                </span>
              </div>
            </div>

            <div className="mt-4">
              <svg
                viewBox={`0 0 ${chartData.w} ${chartData.h}`}
                className="h-56 w-full overflow-visible sm:h-64"
                role="img"
                aria-label="Curva de gasto acumulado actual frente a proyección a 30 días"
              >
                <defs>
                  <linearGradient
                    id="wattActualGrad"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#1D4ED8" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#1D4ED8" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="wattProjGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E08E0B" stopOpacity="0.12" />
                    <stop offset="100%" stopColor="#E08E0B" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {[0, 0.5, 1].map((ratio) => {
                  const y = chartData.padT + chartData.innerH * (1 - ratio);
                  const val = chartData.maxCost * ratio;
                  return (
                    <g key={ratio}>
                      <line
                        x1={chartData.padL}
                        y1={y}
                        x2={chartData.w - 16}
                        y2={y}
                        stroke="#14181F"
                        strokeOpacity="0.08"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={chartData.padL - 10}
                        y={y + 4}
                        textAnchor="end"
                        style={{ fontFamily: "var(--font-mono)" }}
                        className="fill-[#636A78] text-[11px]"
                      >
                        {formatDecimalEs(val, 0)} €
                      </text>
                    </g>
                  );
                })}

                <path d={chartData.fullArea} fill="url(#wattProjGrad)" />
                {chartData.actualArea && (
                  <path d={chartData.actualArea} fill="url(#wattActualGrad)" />
                )}

                {chartData.projectedLine && (
                  <path
                    d={chartData.projectedLine}
                    fill="none"
                    stroke="#E08E0B"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                  />
                )}

                {chartData.actualLine && (
                  <path
                    d={chartData.actualLine}
                    fill="none"
                    stroke="#1D4ED8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}

                <line
                  x1={chartData.todayPoint.x}
                  y1={chartData.padT}
                  x2={chartData.todayPoint.x}
                  y2={chartData.padT + chartData.innerH}
                  stroke="#1D4ED8"
                  strokeOpacity="0.28"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={chartData.todayPoint.x}
                  cy={chartData.todayPoint.y}
                  r="4"
                  fill="#1D4ED8"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                <circle
                  cx={chartData.endPoint.x}
                  cy={chartData.endPoint.y}
                  r="4.5"
                  fill="#E08E0B"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />

                <circle
                  cx={chartData.inspectedPoint.x}
                  cy={chartData.inspectedPoint.y}
                  r="7"
                  fill="none"
                  stroke="#1D4ED8"
                  strokeOpacity="0.35"
                  strokeWidth="1.5"
                />

                {[1, 7, 15, 22, 30].map((day) => (
                  <text
                    key={day}
                    x={chartData.xForDay(day)}
                    y={chartData.h - 6}
                    textAnchor="middle"
                    style={{ fontFamily: "var(--font-mono)" }}
                    className="fill-[#636A78] text-[11px]"
                  >
                    Día {day}
                  </text>
                ))}
              </svg>
            </div>

            {/* Inspector interactivo por día */}
            <div className="mt-4 flex flex-col gap-3 rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-[#14181F]/8 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                <span className="font-medium text-[#14181F]">
                  Día {chartData.inspectedPoint.day}
                </span>
                <span className="text-[#14181F]/20">|</span>
                <span className="font-medium text-[#1D4ED8]">
                  {formatEuro(chartData.inspectedPoint.cost)}
                </span>
                <span className="text-[#636A78]">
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
                className="w-full accent-[#1D4ED8] sm:w-40"
              />
            </div>
          </div>

          {/* Bloque secundario (1/3): Lista clasificada con barras finas */}
          <div className="flex flex-col justify-between rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 lg:col-span-4">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium text-[#14181F]">
                  Reparto por categoría
                </h3>
                <span className="font-mono text-xs font-medium tabular-nums text-[#14181F]">
                  {formatEuro(periodSummary.totalCost)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#636A78]">
                Periodo {periodSummary.period}
              </p>

              <ul className="mt-5 space-y-4">
                {slices.map((slice) => {
                  const barColor =
                    slice.id === "standby"
                      ? "bg-[#E08E0B]"
                      : slice.id === topSliceId
                        ? "bg-[#1D4ED8]"
                        : "bg-[#9CA3AF]";

                  return (
                    <li key={slice.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-medium text-[#14181F]">
                          {slice.label}
                        </span>
                        <span className="whitespace-nowrap font-mono tabular-nums text-[#4E5563]">
                          {formatEuro(slice.cost)}{" "}
                          <span className="text-[#636A78]">
                            ({slice.displayPercent} %)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E2D9]">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
                          style={{
                            width: `${
                              slice.displayPercent > 0
                                ? Math.max(3, slice.displayPercent)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-5 border-t border-[#14181F]/8 pt-3.5 font-mono text-xs tabular-nums text-[#636A78]">
              Total periodo: {formatKwh(periodSummary.totalKwh)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
