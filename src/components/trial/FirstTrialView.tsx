"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { useAuth } from "@/context/AuthContext";
import { useSimulateTransition } from "@/context/SimulateTransitionContext";
import {
  APPLIANCES,
  APPLIANCE_CATEGORIES,
  type Appliance,
  type ApplianceCategory,
  type ApplianceIconId,
} from "@/data/appliances";
import { DEFAULT_PRICE_PER_KWH } from "@/lib/calculator";

interface TrialItem {
  appliance: Appliance;
  dailyHours: number;
  quantity: number;
}

const QUICK_STARTERS: ReadonlyArray<{
  label: string;
  ids: ReadonlyArray<ApplianceIconId>;
}> = [
  {
    label: "Cocina básica",
    ids: ["frigorifico", "induccion", "lavavajillas", "microondas"],
  },
  {
    label: "Teletrabajo",
    ids: ["portatil", "ordenador-sobremesa", "router-wifi", "iluminacion-led"],
  },
  {
    label: "Clima y lavado",
    ids: ["aire-acondicionado", "lavadora", "termo-electrico"],
  },
];

export function FirstTrialView({
  preloadedApplianceId,
}: {
  preloadedApplianceId?: ApplianceIconId;
} = {}) {
  const { homeState, addTrialBatch } = useAuth();
  const { fallbackWaveOrigin, highlightedApplianceId } =
    useSimulateTransition();
  const searchParams = useSearchParams();
  const initialApplianceParam =
    preloadedApplianceId ?? searchParams.get("aparato");

  const [items, setItems] = useState<TrialItem[]>(() => {
    const requested = APPLIANCES.find((a) => a.id === initialApplianceParam);
    const seed = requested ?? APPLIANCES.find((a) => a.id === "frigorifico") ?? APPLIANCES[0];
    return [
      {
        appliance: seed,
        dailyHours: seed.recommendedDailyHours,
        quantity: 1,
      },
    ];
  });

  const [selectedCategory, setSelectedCategory] = useState<
    ApplianceCategory | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [pricePerKwh, setPricePerKwh] = useState<number>(DEFAULT_PRICE_PER_KWH);
  const [savedToHomeCount, setSavedToHomeCount] = useState<number | null>(null);
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (homeState.profile.pricePerKwh > 0) {
      setPricePerKwh(homeState.profile.pricePerKwh);
    }
  }, [homeState.profile.pricePerKwh]);

  useEffect(() => {
    if (!initialApplianceParam) return;
    const requested = APPLIANCES.find((a) => a.id === initialApplianceParam);
    if (!requested) return;
    setItems((prev) => {
      if (prev.some((entry) => entry.appliance.id === requested.id)) {
        return prev;
      }
      return [
        {
          appliance: requested,
          dailyHours: requested.recommendedDailyHours,
          quantity: 1,
        },
        ...prev,
      ];
    });
  }, [initialApplianceParam]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const suggestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return APPLIANCES.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesQuery =
        normalized.length === 0 ||
        item.name.toLowerCase().includes(normalized) ||
        item.categoryLabel.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    }).slice(0, 8);
  }, [query, selectedCategory]);

  function addAppliance(appliance: Appliance) {
    setItems((prev) => {
      const existing = prev.find((entry) => entry.appliance.id === appliance.id);
      if (existing) {
        return prev.map((entry) =>
          entry.appliance.id === appliance.id
            ? { ...entry, quantity: Math.min(20, entry.quantity + 1) }
            : entry
        );
      }
      return [
        ...prev,
        {
          appliance,
          dailyHours: appliance.recommendedDailyHours,
          quantity: 1,
        },
      ];
    });
    setQuery("");
    setDropdownOpen(false);
  }

  function applyPreset(ids: ReadonlyArray<ApplianceIconId>) {
    const nextItems: TrialItem[] = ids
      .map((id) => APPLIANCES.find((a) => a.id === id))
      .filter((a): a is Appliance => Boolean(a))
      .map((appliance) => ({
        appliance,
        dailyHours: appliance.recommendedDailyHours,
        quantity: 1,
      }));
    if (nextItems.length > 0) setItems(nextItems);
  }

  function updateItemHours(id: ApplianceIconId, nextHours: number) {
    const clamped = Math.max(0.1, Math.min(24, nextHours));
    setItems((prev) =>
      prev.map((entry) =>
        entry.appliance.id === id ? { ...entry, dailyHours: clamped } : entry
      )
    );
  }

  function updateItemQuantity(id: ApplianceIconId, delta: number) {
    setItems((prev) =>
      prev.map((entry) =>
        entry.appliance.id === id
          ? { ...entry, quantity: Math.max(1, Math.min(20, entry.quantity + delta)) }
          : entry
      )
    );
  }

  function removeItem(id: ApplianceIconId) {
    setItems((prev) => prev.filter((entry) => entry.appliance.id !== id));
  }

  const simulation = useMemo(() => {
    const breakdown = items.map((entry) => {
      const activeHours = Math.max(0, Math.min(24, entry.dailyHours));
      const standbyHours = Math.max(0, 24 - activeHours);
      const activeKwhDay =
        ((entry.appliance.avgWatts * activeHours) / 1000) * entry.quantity;
      const standbyKwhDay =
        ((entry.appliance.standbyWatts * standbyHours) / 1000) * entry.quantity;
      const totalKwhDay = activeKwhDay + standbyKwhDay;
      const monthlyKwh = totalKwhDay * 30;
      const monthlyCost = monthlyKwh * pricePerKwh;

      return {
        ...entry,
        activeKwhDay,
        standbyKwhDay,
        totalKwhDay,
        monthlyKwh,
        monthlyCost,
      };
    });

    const totalDailyKwh = breakdown.reduce((acc, b) => acc + b.totalKwhDay, 0);
    const totalActiveDailyKwh = breakdown.reduce(
      (acc, b) => acc + b.activeKwhDay,
      0
    );
    const totalStandbyDailyKwh = breakdown.reduce(
      (acc, b) => acc + b.standbyKwhDay,
      0
    );
    const totalWeeklyKwh = totalDailyKwh * 7;
    const totalMonthlyKwh = totalDailyKwh * 30;
    const totalMonthlyCost = totalMonthlyKwh * pricePerKwh;
    const standbyMonthlyCost = totalStandbyDailyKwh * 30 * pricePerKwh;

    return {
      breakdown: breakdown.sort((a, b) => b.monthlyKwh - a.monthlyKwh),
      totalDailyKwh,
      totalActiveDailyKwh,
      totalStandbyDailyKwh,
      totalWeeklyKwh,
      totalMonthlyKwh,
      totalMonthlyCost,
      standbyMonthlyCost,
    };
  }, [items, pricePerKwh]);

  return (
    <motion.div
      initial={
        fallbackWaveOrigin
          ? {
              clipPath: `circle(0px at ${fallbackWaveOrigin.x}px ${fallbackWaveOrigin.y}px)`,
            }
          : false
      }
      animate={
        fallbackWaveOrigin
          ? {
              clipPath: `circle(${fallbackWaveOrigin.maxRadius}px at ${fallbackWaveOrigin.x}px ${fallbackWaveOrigin.y}px)`,
            }
          : { clipPath: "none" }
      }
      transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-8"
    >
      {/* Cabecera de la vista interactiva */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
              Simulador interactivo rápido
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A192F] sm:text-4xl">
              Haz tu primera prueba
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Añade uno o varios electrodomésticos, ajusta tus horas habituales
              y comprueba al instante su consumo real y el gasto oculto en
              stand-by.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-[#475569]">
              Packs rápidos:
            </span>
            {QUICK_STARTERS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.ids)}
                className="cursor-pointer rounded-2xl bg-[#ADD8E6]/45 px-3.5 py-2 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/80"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Zona interactiva en 2 columnas */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Columna izquierda: selector + aparatos activos */}
        <div className="space-y-6 lg:col-span-7">
          {/* Selector para añadir aparatos (capa superior z-40/z-50 para evitar solapamiento del Paso 2) */}
          <section
            className={`relative rounded-3xl border border-[#0A192F]/8 bg-white p-5 shadow-[var(--shadow-apple)] sm:p-6 ${
              dropdownOpen ? "z-50" : "z-30"
            }`}
          >
            <h2 className="text-lg font-extrabold tracking-tight text-[#0A192F]">
              1. Añade electrodomésticos a tu prueba
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label
                  htmlFor="trial-category"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Categoría
                </label>
                <select
                  id="trial-category"
                  value={selectedCategory}
                  onChange={(e) =>
                    setSelectedCategory(
                      e.target.value as ApplianceCategory | "all"
                    )
                  }
                  className="w-full rounded-2xl border border-[#ADD8E6] bg-[#ADD8E6]/25 px-3.5 py-3 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
                >
                  <option value="all">Todas</option>
                  {APPLIANCE_CATEGORIES.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </select>
              </div>

              <div ref={pickerRef} className="relative sm:col-span-8">
                <label
                  htmlFor="trial-search"
                  className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Buscar y añadir aparato
                </label>
                <input
                  id="trial-search"
                  type="text"
                  autoComplete="off"
                  value={query}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") setDropdownOpen(false);
                  }}
                  placeholder="Escribe ej. Lavadora, Horno, Aire acondicionado..."
                  className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 px-4 py-3 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/75 outline-none focus:border-[#0000CD] focus:bg-white"
                />

                {dropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Electrodomésticos disponibles"
                    className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-[#0A192F]/15 bg-white p-1.5 shadow-[0_24px_55px_-12px_rgba(10,25,47,0.28)]"
                  >
                    {suggestions.length > 0 ? (
                      suggestions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => addAppliance(item)}
                          className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#ADD8E6]/30"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <AppliancePhoto
                              id={item.id}
                              imageUrl={item.imageUrl}
                              alt={item.imageAlt}
                              variant="thumb"
                              className="shrink-0"
                            />
                            <span className="truncate">
                              <span className="block truncate text-sm font-semibold text-[#0A192F]">
                                {item.name}
                              </span>
                              <span className="block text-xs text-[#475569]">
                                {item.avgWatts} W · rec.{" "}
                                {item.recommendedDailyHours} h/día
                              </span>
                            </span>
                          </span>
                          <span className="shrink-0 rounded-xl bg-[#FFD700] px-2.5 py-1 text-xs font-extrabold text-[#0A192F]">
                            + Añadir
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="px-3 py-4 text-center text-sm text-[#475569]">
                        Sin resultados para “{query}”.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Lista de aparatos en la simulación */}
          <section className="relative z-10 rounded-3xl border border-[#0A192F]/8 bg-white/95 p-5 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold tracking-tight text-[#0A192F]">
                2. Ajusta horas y unidades ({items.length})
              </h2>
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setItems([])}
                  className="cursor-pointer text-xs font-bold text-[#475569] hover:text-[#FF2D20]"
                >
                  Vaciar lista
                </button>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="mt-4 space-y-3.5">
                {items.map((entry) => {
                  const isPreloadedHighlight =
                    highlightedApplianceId === entry.appliance.id;
                  return (
                  <motion.li
                    key={entry.appliance.id}
                    initial={
                      isPreloadedHighlight
                        ? { scale: 0.97, boxShadow: "0 0 0 3px rgba(255,215,0,0.85)" }
                        : false
                    }
                    animate={{
                      scale: 1,
                      boxShadow: isPreloadedHighlight
                        ? [
                            "0 0 0 3px rgba(255,215,0,0.85)",
                            "0 0 0 6px rgba(255,215,0,0.28)",
                            "0 0 0 0px rgba(255,215,0,0)",
                          ]
                        : "0 0 0 0px rgba(255,215,0,0)",
                    }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    className={`rounded-2xl border p-4 ${
                      isPreloadedHighlight
                        ? "border-[#FFD700] bg-[#FFFAF0]"
                        : "border-[#0A192F]/8 bg-[#FFFAF0]/85"
                    }`}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        <AppliancePhoto
                          id={entry.appliance.id}
                          imageUrl={entry.appliance.imageUrl}
                          alt={entry.appliance.imageAlt}
                          variant="preview"
                          className="shrink-0"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-extrabold text-[#0A192F] sm:text-base">
                              {entry.appliance.name}
                            </h3>
                            <span className="rounded-xl bg-[#ADD8E6]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#0A192F]">
                              {entry.appliance.avgWatts} W
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#475569]">
                            Stand-by: {entry.appliance.standbyWatts} W ·
                            Recomendado: {entry.appliance.recommendedDailyHours}{" "}
                            h/día
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeItem(entry.appliance.id)}
                        className="self-end cursor-pointer rounded-xl px-2.5 py-1 text-xs font-bold text-[#475569] transition-colors hover:bg-white hover:text-[#FF2D20] sm:self-auto"
                      >
                        Quitar
                      </button>
                    </div>

                    <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-[#0A192F]/6 pt-3.5 sm:grid-cols-2">
                      {/* Horas al día */}
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 ring-1 ring-[#0A192F]/8">
                        <span className="text-xs font-bold text-[#475569]">
                          Horas / día
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateItemHours(
                                entry.appliance.id,
                                Number((entry.dailyHours - 0.5).toFixed(2))
                              )
                            }
                            aria-label={`Reducir horas de ${entry.appliance.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-sm font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={0.1}
                            max={24}
                            step={0.1}
                            value={entry.dailyHours}
                            onChange={(e) => {
                              const parsed = parseFloat(e.target.value);
                              if (!Number.isNaN(parsed)) {
                                updateItemHours(entry.appliance.id, parsed);
                              }
                            }}
                            aria-label={`Horas diarias de ${entry.appliance.name}`}
                            className="w-14 bg-transparent text-center text-sm font-extrabold text-[#0A192F] outline-none"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateItemHours(
                                entry.appliance.id,
                                Number((entry.dailyHours + 0.5).toFixed(2))
                              )
                            }
                            aria-label={`Aumentar horas de ${entry.appliance.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-sm font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Cantidad */}
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 ring-1 ring-[#0A192F]/8">
                        <span className="text-xs font-bold text-[#475569]">
                          Unidades
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(entry.appliance.id, -1)
                            }
                            aria-label={`Reducir unidades de ${entry.appliance.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-sm font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45"
                          >
                            −
                          </button>
                          <span className="min-w-6 text-center text-sm font-extrabold text-[#0A192F]">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateItemQuantity(entry.appliance.id, 1)
                            }
                            aria-label={`Aumentar unidades de ${entry.appliance.name}`}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-sm font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[#0A192F]/15 bg-[#FFFAF0]/70 p-8 text-center">
                <p className="text-sm font-bold text-[#0A192F]">
                  Aún no has añadido ningún electrodoméstico.
                </p>
                <p className="mt-1 text-xs text-[#475569]">
                  Usa el buscador superior o pulsa en un pack rápido para ver la
                  simulación al instante.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha fija: Resumen de simulación rápida */}
        <aside className="rounded-3xl border border-[#0A192F]/10 bg-white/95 p-6 shadow-[var(--shadow-apple-lg)] backdrop-blur-xs lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
              Simulación en vivo
            </span>

            <label className="flex items-center gap-1.5 text-xs font-semibold text-[#475569]">
              <span>Tarifa:</span>
              <input
                type="number"
                min={0.05}
                max={1}
                step={0.01}
                value={pricePerKwh}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  if (!Number.isNaN(v)) {
                    setPricePerKwh(Math.max(0.05, Math.min(1, v)));
                  }
                }}
                aria-label="Precio estimado en euros por kilovatio hora"
                className="w-16 rounded-xl border border-[#0A192F]/12 bg-[#FFFAF0] px-2 py-1 text-center text-xs font-bold text-[#0A192F] outline-none focus:border-[#0000CD]"
              />
              <span>€/kWh</span>
            </label>
          </div>

          {/* Cifra protagonista mensual */}
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#0000CD] to-[#0A192F] p-5 text-white">
            <span className="text-xs font-semibold text-[#ADD8E6]">
              Proyección mensual estimada (30 días)
            </span>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight text-[#FFD700]">
                {simulation.totalMonthlyCost.toFixed(2)} €
              </span>
              <span className="text-sm font-semibold text-white/80">
                / mes
              </span>
            </div>
            <p className="mt-1 text-xs text-[#ADD8E6]">
              {simulation.totalMonthlyKwh.toFixed(1)} kWh al mes · Incluye{" "}
              {simulation.standbyMonthlyCost.toFixed(2)} € en stand-by
            </p>
          </div>

          {/* Métricas rápidas */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#FFFAF0] p-3.5 ring-1 ring-[#0A192F]/6">
              <span className="block text-xs font-semibold text-[#475569]">
                Consumo diario
              </span>
              <span className="mt-1 block text-lg font-extrabold text-[#0000CD]">
                {simulation.totalDailyKwh.toFixed(2)} kWh
              </span>
            </div>
            <div className="rounded-2xl bg-[#FFFAF0] p-3.5 ring-1 ring-[#0A192F]/6">
              <span className="block text-xs font-semibold text-[#475569]">
                Consumo semanal
              </span>
              <span className="mt-1 block text-lg font-extrabold text-[#0A192F]">
                {simulation.totalWeeklyKwh.toFixed(1)} kWh
              </span>
            </div>
          </div>

          {/* Reparto por electrodoméstico */}
          {simulation.breakdown.length > 0 && (
            <div className="mt-5 border-t border-[#0A192F]/8 pt-4">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#475569]">
                Peso por electrodoméstico
              </h3>
              <ul className="mt-3 space-y-2.5">
                {simulation.breakdown.map((entry) => {
                  const pct =
                    simulation.totalMonthlyKwh > 0
                      ? Math.round(
                          (entry.monthlyKwh / simulation.totalMonthlyKwh) * 100
                        )
                      : 0;
                  return (
                    <li key={entry.appliance.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0A192F]">
                          {entry.appliance.name}
                          {entry.quantity > 1 ? ` ×${entry.quantity}` : ""}
                        </span>
                        <span className="font-semibold text-[#475569]">
                          {entry.monthlyCost.toFixed(2)} € ({pct} %)
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#ADD8E6]/35">
                        <div
                          className="h-full rounded-full bg-[#0000CD] transition-all duration-300"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Consejo destacado del mayor consumidor */}
          {simulation.breakdown[0] && (
            <div className="mt-5 rounded-2xl bg-[#ADD8E6]/25 p-4">
              <span className="text-xs font-extrabold text-[#0000CD]">
                Mayor impacto: {simulation.breakdown[0].appliance.name}
              </span>
              <p className="mt-1 text-xs leading-relaxed text-[#0A192F]">
                {simulation.breakdown[0].appliance.savingTip}
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => {
                if (items.length === 0) return;
                void addTrialBatch(items, pricePerKwh);
                setSavedToHomeCount(items.length);
              }}
              className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#FFD700] px-5 py-3 text-sm font-extrabold text-[#0A192F] shadow-xs transition-transform duration-300 hover:scale-[1.02] hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {savedToHomeCount !== null
                  ? `Guardados (${savedToHomeCount}) en Mi Hogar ✓`
                  : "Guardar estos aparatos en Mi Hogar"}
              </span>
            </button>
            <Link
              href="/mi-hogar"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#ADD8E6]/55 px-4 py-2.5 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/85"
            >
              <span>Ir a Perfil / Mi Hogar</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/catalogo"
              className="inline-flex w-full items-center justify-center rounded-2xl bg-[#FFFAF0] px-4 py-2.5 text-xs font-bold text-[#0A192F] ring-1 ring-[#0A192F]/10 transition-colors hover:bg-[#ADD8E6]/30"
            >
              Explorar catálogo completo
            </Link>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
