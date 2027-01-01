"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { AnimatedNumber } from "@/components/motion/MotionPrimitives";
import {
  formatDecimalEs,
  formatEuro,
  formatKwh,
  type HomePeriodSummary,
} from "@/lib/calculator";
import { EASE_OUT_QUINT } from "@/lib/motion";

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
    { id: "cocina", label: "Cocina", color: "#0B6E5B" },
    { id: "climatizacion", label: "Climatización", color: "#1E56A0" },
    { id: "lavado", label: "Lavado", color: "#3F5249" },
    { id: "entretenimiento", label: "Entretenimiento", color: "#7B8F85" },
    { id: "standby", label: "Stand-by", color: "#C87A08" },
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
  const prefersReducedMotion = useReducedMotion();
  const [selectedDay, setSelectedDay] = useState<number>(30);

  const slices = useMemo(
    () =>
      [...buildCategoryDistribution(periodSummary)].sort(
        (a, b) => b.cost - a.cost
      ),
    [periodSummary]
  );

  const topSliceId = slices[0]?.cost ? slices[0].id : null;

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
      className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 text-[#F7F3E8] shadow-[0_10px_24px_-12px_rgba(2,8,22,0.75)] sm:p-8"
    >
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="analytics-heading"
            className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]"
          >
            <PixelBoltGlyph
              className="h-4 w-3.5 shrink-0"
              fill="#F6D54A"
              outline="#050E1C"
            />
            <span>Proyección a 30 días y reparto por categorías</span>
          </h2>
          <p className="mt-1 text-sm text-[#B8CEE6]">
            Evolución acumulada frente a la estimación mensual (30 días) y peso
            de cada bloque.
          </p>
        </div>
      </div>

      {!hasDevices ? (
        <div className="mt-6 flex flex-col items-center rounded-[14px] border border-[#7DD3FC]/16 bg-[#071324] p-8 text-center">
          <PixelBoltGlyph
            className="mb-2 h-6 w-5"
            fill="#F6D54A"
            outline="#050E1C"
          />
          <p className="font-display text-sm font-semibold text-[#F7F3E8]">
            Añade electrodomésticos para activar las gráficas de consumo
          </p>
          <p className="mt-1 text-xs text-[#9AB5D4]">
            En cuanto guardes al menos un aparato verás la curva mensual y el
            reparto por categorías.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#7DD3FC]/16 pt-6 lg:grid-cols-12 lg:divide-x lg:divide-[#7DD3FC]/16">
          {/* Gráfica principal (2/3): Curva de proyección mensual */}
          <div className="lg:col-span-8 lg:pr-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#F7F3E8]">
                  Curva de gasto acumulado
                </h3>
                <p className="mt-0.5 text-xs text-[#9AB5D4]">
                  Día {chartData.accumulatedDay} registrado frente a cierre a 30
                  días
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-[#C5D8EC]">
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-0.5 w-3.5 bg-[#4ADE80]"
                    aria-hidden="true"
                  />
                  Acumulado
                </span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="h-0 w-3.5 border-t-2 border-dashed border-[#F6D54A]"
                    aria-hidden="true"
                  />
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
                    <stop offset="0%" stopColor="#4ADE80" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#4ADE80" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="wattProjGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F6D54A" stopOpacity="0.14" />
                    <stop offset="100%" stopColor="#F6D54A" stopOpacity="0" />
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
                        stroke="#7DD3FC"
                        strokeOpacity="0.14"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={chartData.padL - 10}
                        y={y + 4}
                        textAnchor="end"
                        style={{ fontFamily: "var(--font-mono)" }}
                        className="fill-[#9AB5D4] text-[11px]"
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
                  <motion.path
                    d={chartData.projectedLine}
                    fill="none"
                    stroke="#F6D54A"
                    strokeWidth="2.2"
                    strokeDasharray="5 5"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.65, ease: EASE_OUT_QUINT }}
                  />
                )}

                {chartData.actualLine && (
                  <motion.path
                    d={chartData.actualLine}
                    fill="none"
                    stroke="#4ADE80"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    initial={prefersReducedMotion ? false : { pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_QUINT }}
                  />
                )}

                <line
                  x1={chartData.todayPoint.x}
                  y1={chartData.padT}
                  x2={chartData.todayPoint.x}
                  y2={chartData.padT + chartData.innerH}
                  stroke="#4ADE80"
                  strokeOpacity="0.35"
                  strokeDasharray="2 2"
                />
                <circle
                  cx={chartData.todayPoint.x}
                  cy={chartData.todayPoint.y}
                  r="4"
                  fill="#4ADE80"
                  stroke="#0B192E"
                  strokeWidth="2"
                />

                <circle
                  cx={chartData.endPoint.x}
                  cy={chartData.endPoint.y}
                  r="4.5"
                  fill="#F6D54A"
                  stroke="#0B192E"
                  strokeWidth="2"
                />

                <circle
                  cx={chartData.inspectedPoint.x}
                  cy={chartData.inspectedPoint.y}
                  r="7.5"
                  fill="none"
                  stroke="#4ADE80"
                  strokeOpacity="0.55"
                  strokeWidth="1.6"
                />

                {[1, 7, 15, 22, 30].map((day) => (
                  <text
                    key={day}
                    x={chartData.xForDay(day)}
                    y={chartData.h - 6}
                    textAnchor="middle"
                    style={{ fontFamily: "var(--font-mono)" }}
                    className="fill-[#9AB5D4] text-[11px]"
                  >
                    Día {day}
                  </text>
                ))}
              </svg>
            </div>

            {/* Inspector interactivo por día con slider de alto contraste */}
            <div className="mt-4 flex flex-col gap-3 rounded-[10px] border border-[#7DD3FC]/18 bg-[#071324] px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs tabular-nums">
                <span className="font-semibold text-[#F7F3E8]">
                  Día {chartData.inspectedPoint.day}
                </span>
                <span className="text-[#7DD3FC]/30">|</span>
                <span className="font-semibold text-[#4ADE80]">
                  <AnimatedNumber
                    value={chartData.inspectedPoint.cost}
                    formatter={formatEuro}
                  />
                </span>
                <span className="text-[#9AB5D4]">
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
                className="watt-range-dark w-full sm:w-44"
              />
            </div>
          </div>

          {/* Bloque secundario (1/3): Lista clasificada con barras finas animadas */}
          <div className="flex flex-col justify-between lg:col-span-4 lg:pl-6">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#F7F3E8]">
                  Reparto por categoría
                </h3>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#F6D54A]">
                  {formatEuro(periodSummary.totalCost)}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#9AB5D4]">
                Periodo {periodSummary.period}
              </p>

              <ul className="mt-5 space-y-4">
                {slices.map((slice) => {
                  const barColor =
                    slice.id === "standby"
                      ? "bg-[#F6D54A]"
                      : slice.id === topSliceId
                        ? "bg-[#4ADE80]"
                        : "bg-[#60A5FA]/70";

                  return (
                    <li key={slice.id} className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#F7F3E8]">
                          {slice.label}
                        </span>
                        <span className="whitespace-nowrap font-mono tabular-nums text-[#C5D8EC]">
                          {formatEuro(slice.cost)}{" "}
                          <span className="text-[#9AB5D4]">
                            ({slice.displayPercent} %)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#172B4A]">
                        <motion.div
                          initial={false}
                          animate={{
                            width: `${
                              slice.displayPercent > 0
                                ? Math.max(3, slice.displayPercent)
                                : 0
                            }%`,
                          }}
                          transition={{ duration: 0.34, ease: EASE_OUT_QUINT }}
                          className={`h-full rounded-full ${barColor}`}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="mt-6 border-t border-[#7DD3FC]/16 pt-3.5 font-mono text-xs tabular-nums text-[#9AB5D4]">
              Total periodo: {formatKwh(periodSummary.totalKwh)}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
