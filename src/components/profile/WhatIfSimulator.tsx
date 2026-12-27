"use client";

import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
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
      className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="whatif-heading"
            className="text-xl font-medium tracking-[-0.015em] text-[#14181F]"
          >
            ¿Y si...? Simula escenarios de ahorro
          </h2>
          <p className="mt-1 text-sm text-[#4E5563]">
            Prueba reducciones de uso o apagado de stand-by sin modificar tus
            datos guardados
          </p>
        </div>

        {hasChanges && (
          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 self-start rounded-lg border border-[#14181F]/14 bg-white px-3 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8] sm:self-auto"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#636A78]" strokeWidth={1.5} />
            <span>Restablecer</span>
          </button>
        )}
      </div>

      {appliances.length === 0 ? (
        <div className="mt-6 rounded-xl border border-dashed border-[#14181F]/16 bg-[#F7F6F2] p-8 text-center">
          <p className="text-sm font-medium text-[#14181F]">
            Guarda tus electrodomésticos para probar escenarios de ahorro
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controles unificados en cobalto */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-4 rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
              <div>
                <h3 className="text-sm font-medium text-[#14181F]">
                  Apagar todo el consumo en stand-by
                </h3>
                <p className="mt-0.5 text-xs text-[#4E5563]">
                  Con regletas con interruptor ahorrarías{" "}
                  <span className="font-mono font-medium tabular-nums text-[#14181F]">
                    {formatEuro(baselineMonthly.totalStandbyCost)}/mes
                  </span>
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={cutAllStandby}
                aria-label="Simular apagado total de stand-by"
                onClick={() => setCutAllStandby((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                  cutAllStandby ? "bg-[#1D4ED8]" : "bg-[#14181F]/20"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
                    cutAllStandby ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="whatif-global-slider"
                  className="text-sm font-medium text-[#14181F]"
                >
                  Reducción general de horas diarias
                </label>
                <span className="font-mono text-xs font-medium tabular-nums text-[#1D4ED8]">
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
                className="mt-3 w-full accent-[#1D4ED8]"
              />
              <div className="mt-1 flex justify-between font-mono text-[11px] text-[#636A78]">
                <span>0 %</span>
                <span>−25 %</span>
                <span>−50 %</span>
              </div>
            </div>

            {topAppliances.length > 0 && (
              <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
                <h3 className="text-xs font-medium text-[#4E5563]">
                  Ajuste individual en tus mayores consumidores
                </h3>
                <ul className="mt-3 space-y-2.5">
                  {topAppliances.map((entry) => {
                    const pct = deviceReductionPct[entry.appliance.id] ?? 0;
                    const simMinutes = Math.round(
                      entry.appliance.dailyMinutes *
                        (1 - Math.min(80, globalHoursReductionPct + pct) / 100)
                    );
                    return (
                      <li
                        key={entry.appliance.id}
                        className="rounded-lg bg-white p-3 ring-1 ring-[#14181F]/6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-medium text-[#14181F]">
                            {entry.appliance.name}
                          </span>
                          <span className="font-mono tabular-nums text-[#4E5563]">
                            {formatMinutesLabel(entry.appliance.dailyMinutes)} →{" "}
                            <span className="font-medium text-[#1D4ED8]">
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
                          className="mt-2 w-full accent-[#1D4ED8]"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Panel de ahorro sereno en superficie clara + verde semántico */}
          <div className="flex flex-col justify-between rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 lg:col-span-5">
            <div>
              <span className="text-xs font-medium text-[#4E5563]">
                Resultado simulado
              </span>

              <div className="mt-4 space-y-3">
                <div className="rounded-xl bg-white p-4 ring-1 ring-[#14181F]/8">
                  <span className="text-xs text-[#636A78]">
                    Ahorro mensual estimado
                  </span>
                  <p className="mt-1 font-mono text-2xl font-medium tabular-nums text-[#15803D]">
                    {formatEuro(monthlySavingsEur)}
                  </p>
                  <p className="mt-1 font-mono text-xs tabular-nums text-[#636A78]">
                    {formatKwh(monthlySavingsKwh)} menos (−
                    {formatDecimalEs(reductionPercent, 1)} % frente al gasto
                    actual)
                  </p>
                </div>

                <div className="rounded-xl border border-[#15803D]/20 bg-[#15803D]/[0.05] p-4">
                  <span className="text-xs text-[#15803D]">
                    Ahorro anual estimado (12 meses)
                  </span>
                  <p className="mt-1 font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#15803D]">
                    {formatEuro(yearlySavingsEur)}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-[#14181F]/8 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#4E5563]">Estimación mensual actual</span>
                <span className="font-mono font-medium tabular-nums text-[#14181F]">
                  {formatEuro(baselineMonthly.totalCost)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#4E5563]">Nueva estimación simulada</span>
                <span className="font-mono text-sm font-medium tabular-nums text-[#1D4ED8]">
                  {formatEuro(simulatedMonthly.totalCost)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#E5E2D9]">
                <div
                  className="h-full rounded-full bg-[#1D4ED8] transition-[width] duration-300"
                  style={{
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
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
