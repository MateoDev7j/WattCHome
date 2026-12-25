"use client";

import { useMemo, useState } from "react";
import {
  calculateHomeSummary,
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

  // Top 5 electrodomésticos más relevantes para ajuste individual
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
      className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-2xl bg-[#FFD700]/45 px-3 py-1 text-xs font-bold text-[#0A192F]">
            Simulador interactivo · Sin alterar tus datos reales
          </span>
          <h2
            id="whatif-heading"
            className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl"
          >
            ¿Y si...? Descubre cuánto puedes ahorrar
          </h2>
          <p className="mt-1 text-xs text-[#475569] sm:text-sm">
            Mueve los deslizadores o apaga el stand-by para ver el impacto real
            al mes y al año sin modificar tu configuración guardada.
          </p>
        </div>

        {hasChanges && (
          <button
            type="button"
            onClick={resetSimulation}
            className="inline-flex cursor-pointer items-center self-start rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0] px-4 py-2 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/40 sm:self-auto"
          >
            Restablecer simulación
          </button>
        )}
      </div>

      {appliances.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#0A192F]/15 bg-[#FFFAF0] p-8 text-center">
          <p className="text-sm font-bold text-[#0A192F]">
            Guarda tus electrodomésticos para probar escenarios de ahorro.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Controles interactivos */}
          <div className="space-y-4 lg:col-span-7">
            {/* Switch stand-by */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#0A192F]">
                  Apagar todo el consumo en stand-by
                </h3>
                <p className="mt-0.5 text-xs text-[#475569]">
                  Usando regletas con interruptor ahorrarías{" "}
                  <strong className="text-[#0000CD]">
                    {formatEuro(baselineMonthly.totalStandbyCost)} / mes
                  </strong>{" "}
                  en consumo fantasma.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={cutAllStandby}
                aria-label="Simular apagado total de stand-by"
                onClick={() => setCutAllStandby((prev) => !prev)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  cutAllStandby ? "bg-[#0000CD]" : "bg-[#0A192F]/20"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                    cutAllStandby ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Slider global de reducción de horas */}
            <div className="rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="whatif-global-slider"
                  className="text-sm font-extrabold text-[#0A192F]"
                >
                  Reducción general de horas de uso diario
                </label>
                <span className="rounded-xl bg-[#0000CD] px-2.5 py-1 text-xs font-extrabold text-white">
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
                className="mt-3 w-full accent-[#0000CD]"
              />
              <div className="mt-1 flex justify-between text-[11px] font-semibold text-[#475569]">
                <span>0 % (uso actual)</span>
                <span>−25 %</span>
                <span>−50 %</span>
              </div>
            </div>

            {/* Sliders individuales para los principales consumidores */}
            {topAppliances.length > 0 && (
              <div className="rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-4">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                  Ajuste fino en tus aparatos con mayor gasto
                </h3>
                <ul className="mt-3 space-y-3">
                  {topAppliances.map((entry) => {
                    const pct = deviceReductionPct[entry.appliance.id] ?? 0;
                    const simMinutes = Math.round(
                      entry.appliance.dailyMinutes *
                        (1 - Math.min(80, globalHoursReductionPct + pct) / 100)
                    );
                    return (
                      <li
                        key={entry.appliance.id}
                        className="rounded-xl bg-white p-3 ring-1 ring-[#0A192F]/6"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-extrabold text-[#0A192F]">
                            {entry.appliance.name}
                          </span>
                          <span className="font-semibold text-[#475569]">
                            {formatMinutesLabel(entry.appliance.dailyMinutes)} →{" "}
                            <strong className="text-[#0000CD]">
                              {formatMinutesLabel(simMinutes)}
                            </strong>{" "}
                            ({pct > 0 ? `−${pct}%` : "sin cambio"})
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
                          className="mt-2 w-full accent-[#FFD700]"
                        />
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>

          {/* Panel de ahorro en vivo */}
          <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-[#040714] via-[#07113A] to-[#0A192F] p-6 text-white shadow-sm lg:col-span-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-2xl bg-white/10 px-3 py-1 text-xs font-bold text-[#ADD8E6]">
                <span className="h-2 w-2 rounded-full bg-[#FFD700]" />
                Ahorro simulado
              </span>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1">
                <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4">
                  <span className="text-xs font-semibold text-[#ADD8E6]">
                    Ahorro mensual estimado
                  </span>
                  <p className="mt-1 text-3xl font-extrabold text-[#FFD700]">
                    {formatEuro(monthlySavingsEur)}
                  </p>
                  <p className="mt-1 text-xs text-white/75">
                    {formatKwh(monthlySavingsKwh)} menos al mes (−
                    {reductionPercent.toFixed(1)} %)
                  </p>
                </div>

                <div className="rounded-2xl border border-[#FFD700]/30 bg-[#FFD700]/12 p-4">
                  <span className="text-xs font-semibold text-[#FFF7AE]">
                    Ahorro anual estimado (12 meses)
                  </span>
                  <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#FFD700]">
                    {formatEuro(yearlySavingsEur)}
                  </p>
                  <p className="mt-1 text-xs text-white/80">
                    Dinero que se queda en el presupuesto familiar cada año.
                  </p>
                </div>
              </div>
            </div>

            {/* Comparativa factura actual vs simulada */}
            <div className="mt-6 space-y-2.5 border-t border-white/15 pt-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-white/75">Estimación mensual actual</span>
                <strong className="font-extrabold text-white">
                  {formatEuro(baselineMonthly.totalCost)}
                </strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#ADD8E6]">Nueva factura simulada</span>
                <strong className="text-sm font-extrabold text-[#FFD700]">
                  {formatEuro(simulatedMonthly.totalCost)}
                </strong>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full bg-[#FFD700] transition-all duration-300"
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
