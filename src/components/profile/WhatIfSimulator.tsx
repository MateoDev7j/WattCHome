"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { RotateCcw } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import {
  AnimatedNumber,
  TactileSwitch,
} from "@/components/motion/MotionPrimitives";
import {
  calculateHomeSummary,
  formatDecimalEs,
  formatEuro,
  formatKwh,
  formatMinutesLabel,
  type HomePeriodSummary,
  type SavedAppliance,
  type UserProfile,
} from "@/lib/calculator";
import { EASE_OUT_QUINT } from "@/lib/motion";

interface WhatIfSimulatorProps {
  appliances: ReadonlyArray<SavedAppliance>;
  profile: UserProfile;
  baselineMonthly: HomePeriodSummary;
}

export function WhatIfSimulator({
  appliances,
  profile,
  baselineMonthly,
}: WhatIfSimulatorProps) {
  const [cutAllStandby, setCutAllStandby] = useState(false);
  const [globalHoursReductionPct, setGlobalHoursReductionPct] = useState(0);
  const [deviceReductionPct, setDeviceReductionPct] = useState<
    Record<string, number>
  >({});

  const topAppliances = useMemo(
    () => baselineMonthly.devices.slice(0, 5),
    [baselineMonthly.devices]
  );

  const simulatedMonthly = useMemo(() => {
    const adjusted: SavedAppliance[] = appliances.map((item) => {
      const specificPct = deviceReductionPct[item.id] ?? 0;
      const combinedReduction = Math.min(
        80,
        globalHoursReductionPct + specificPct
      );
      const nextMinutes = Math.round(
        item.dailyMinutes * (1 - combinedReduction / 100)
      );

      return {
        ...item,
        dailyMinutes: Math.max(0, nextMinutes),
        includeStandby: cutAllStandby ? false : item.includeStandby,
      };
    });

    return calculateHomeSummary(adjusted, profile, "mensual");
  }, [
    appliances,
    profile,
    cutAllStandby,
    globalHoursReductionPct,
    deviceReductionPct,
  ]);

  const monthlySavingsEur = Math.max(
    0,
    baselineMonthly.totalCost - simulatedMonthly.totalCost
  );
  const yearlySavingsEur = monthlySavingsEur * 12;
  const monthlySavingsKwh = Math.max(
    0,
    baselineMonthly.totalKwh - simulatedMonthly.totalKwh
  );
  const reductionPercent =
    baselineMonthly.totalCost > 0
      ? (monthlySavingsEur / baselineMonthly.totalCost) * 100
      : 0;

  const hasChanges =
    cutAllStandby ||
    globalHoursReductionPct > 0 ||
    Object.values(deviceReductionPct).some((v) => v > 0);

  function resetSimulation() {
    setCutAllStandby(false);
    setGlobalHoursReductionPct(0);
    setDeviceReductionPct({});
  }

  return (
    <section
      id="simulador-y-si"
      aria-labelledby="whatif-heading"
      className="rounded-[14px] border border-[#12201A]/16 bg-[#FFFDF8] p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="whatif-heading"
            className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#0E1C16]"
          >
            <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
            <span>¿Y si…? Simula escenarios de ahorro</span>
          </h2>
          <p className="mt-1 text-sm text-[#3F5249]">
            Prueba reducciones de uso o apagado de stand-by (mes de 30 días) sin
            modificar tus datos guardados.
          </p>
        </div>

        {hasChanges && (
          <button
            type="button"
            onClick={resetSimulation}
            className="press-tactile inline-flex h-10 cursor-pointer items-center gap-1.5 self-start rounded-[10px] border border-[#12201A]/18 bg-[#FFFDF8] px-3.5 text-xs font-semibold text-[#0E1C16] hover:bg-[#F3EFE6] sm:self-auto"
          >
            <RotateCcw
              className="h-3.5 w-3.5 text-[#5A6D64]"
              strokeWidth={1.75}
            />
            <span>Restablecer</span>
          </button>
        )}
      </div>

      {appliances.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-[14px] border border-[#12201A]/16 bg-[#F3EFE6]/85 p-8 text-center">
          <PixelBoltGlyph className="mb-2 h-6 w-5" />
          <p className="font-display text-sm font-semibold text-[#0E1C16]">
            Guarda tus electrodomésticos para probar escenarios de ahorro
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#12201A]/12 pt-6 lg:grid-cols-12">
          {/* Controles unificados */}
          <div className="space-y-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 rounded-[14px] border border-[#12201A]/14 bg-[#F3EFE6] px-4 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-[#0E1C16]">
                  Apagar todo el consumo en stand-by
                </h3>
                <p className="mt-0.5 text-xs text-[#3F5249]">
                  Con regletas con interruptor ahorrarías{" "}
                  <span className="font-mono font-semibold tabular-nums text-[#0E1C16]">
                    {formatEuro(baselineMonthly.totalStandbyCost)}/mes
                  </span>
                </p>
              </div>
              <TactileSwitch
                checked={cutAllStandby}
                onChange={() => setCutAllStandby((prev) => !prev)}
                ariaLabel="Simular apagado total de stand-by"
              />
            </div>

            <div className="rounded-[14px] border border-[#12201A]/14 bg-[#F3EFE6] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="whatif-global-slider"
                  className="text-sm font-semibold text-[#0E1C16]"
                >
                  Reducción general de horas diarias
                </label>
                <span className="font-mono text-xs font-semibold tabular-nums text-[#0B6E5B]">
                  −{globalHoursReductionPct} %
                </span>
              </div>
              <input
                id="whatif-global-slider"
                type="range"
                min={0}
                max={50}
                step={5}
                value={globalHoursReductionPct}
                onChange={(e) =>
                  setGlobalHoursReductionPct(Number(e.target.value))
                }
                className="watt-range mt-3 w-full"
              />
              <div className="mt-1.5 flex justify-between font-mono text-[11px] text-[#5A6D64]">
                <span>0 %</span>
                <span>−25 %</span>
                <span>−50 %</span>
              </div>
            </div>

            {topAppliances.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <h3 className="text-xs font-semibold text-[#3F5249]">
                  Ajuste individual en tus mayores consumidores
                </h3>
                <ul className="divide-y divide-[#12201A]/12 rounded-[14px] border border-[#12201A]/14 bg-[#F3EFE6]/70 px-4">
                  {topAppliances.map((entry) => {
                    const pct = deviceReductionPct[entry.appliance.id] ?? 0;
                    const simMinutes = Math.round(
                      entry.appliance.dailyMinutes *
                        (1 - Math.min(80, globalHoursReductionPct + pct) / 100)
                    );
                    return (
                      <li key={entry.appliance.id} className="py-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-[#0E1C16]">
                            {entry.appliance.name}
                          </span>
                          <span className="font-mono tabular-nums text-[#3F5249]">
                            {formatMinutesLabel(entry.appliance.dailyMinutes)} →{" "}
                            <span className="font-semibold text-[#0B6E5B]">
                              {formatMinutesLabel(simMinutes)}
                            </span>
                            {pct > 0 ? ` (−${pct} %)` : ""}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={60}
                          step={5}
                          value={pct}
                          aria-label={`Reducir horas de ${entry.appliance.name}`}
                          onChange={(e) =>
                            setDeviceReductionPct((prev) => ({
                              ...prev,
                              [entry.appliance.id]: Number(e.target.value),
                            }))
                          }
                          className="watt-range mt-2.5 w-full"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Panel de ahorro en vivo con AnimatedNumber */}
          <div className="flex flex-col justify-between rounded-[14px] border border-[#117A4B]/24 bg-[#117A4B]/[0.06] p-5 lg:col-span-5">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[#117A4B]">
                Resultado simulado
              </span>

              <div className="mt-4 space-y-4">
                <div className="border-b border-[#117A4B]/15 pb-4">
                  <span className="text-xs text-[#3F5249]">
                    Ahorro mensual estimado
                  </span>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[#117A4B]">
                    <AnimatedNumber
                      value={monthlySavingsEur}
                      formatter={formatEuro}
                    />
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#3F5249]">
                    {formatKwh(monthlySavingsKwh)} menos (−
                    {formatDecimalEs(reductionPercent, 1)} % frente al gasto
                    actual)
                  </p>
                </div>

                <div>
                  <span className="text-xs font-semibold text-[#117A4B]">
                    Ahorro anual estimado (12 meses)
                  </span>
                  <p className="mt-1 font-mono text-3xl font-semibold tracking-[-0.03em] text-[#0E1C16]">
                    <AnimatedNumber
                      value={yearlySavingsEur}
                      formatter={formatEuro}
                    />
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[#117A4B]/15 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#3F5249]">Estimación mensual actual</span>
                <span className="font-mono font-semibold tabular-nums text-[#0E1C16]">
                  {formatEuro(baselineMonthly.totalCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#3F5249]">Nueva estimación simulada</span>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#0B6E5B]">
                  <AnimatedNumber
                    value={simulatedMonthly.totalCost}
                    formatter={formatEuro}
                  />
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#DDD6C7]">
                <motion.div
                  initial={false}
                  animate={{
                    width: `${
                      baselineMonthly.totalCost > 0
                        ? Math.max(
                            6,
                            Math.round(
                              (simulatedMonthly.totalCost /
                                baselineMonthly.totalCost) *
                                100
                            )
                          )
                        : 100
                    }%`,
                  }}
                  transition={{ duration: 0.34, ease: EASE_OUT_QUINT }}
                  className="h-full rounded-full bg-[#0B6E5B]"
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
