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

interface CycleConfig {
  defaultUsesPerWeek: number;
  cycleHours: number;
}

/**
 * Electrodomésticos que se usan por ciclos o usos semanales en lugar de horas continuas diarias.
 */
const CYCLE_APPLIANCE_CONFIG: Partial<Record<ApplianceIconId, CycleConfig>> = {
  lavadora: { defaultUsesPerWeek: 4, cycleHours: 1.4 },
  lavavajillas: { defaultUsesPerWeek: 5, cycleHours: 1.4 },
  secadora: { defaultUsesPerWeek: 3, cycleHours: 1.4 },
  horno: { defaultUsesPerWeek: 4, cycleHours: 0.9 },
  "freidora-aire": { defaultUsesPerWeek: 5, cycleHours: 0.5 },
  plancha: { defaultUsesPerWeek: 2, cycleHours: 1.0 },
  aspiradora: { defaultUsesPerWeek: 3, cycleHours: 0.5 },
  "robot-cocina": { defaultUsesPerWeek: 4, cycleHours: 0.7 },
  "secador-pelo": { defaultUsesPerWeek: 5, cycleHours: 0.25 },
};

interface TrialItem {
  appliance: Appliance;
  mode: "cycle" | "continuous";
  /** Usos/ciclos a la semana (si mode === "cycle"). */
  usesPerWeek: number;
  /** Duración media de cada ciclo en horas (si mode === "cycle"). */
  cycleHours: number;
  /** Horas al día (si mode === "continuous"). */
  dailyHours: number;
  quantity: number;
  isExample?: boolean;
}

const QUICK_STARTERS: ReadonlyArray<{
  label: string;
  ids: ReadonlyArray<ApplianceIconId>;
}> = [
  {
    label: "Cocina básica",
    ids: ["frigorifico", "horno", "lavavajillas", "microondas"],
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

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function formatNumberEs(value: number, decimals = 1): string {
  const rounded = roundTo(Number.isFinite(value) ? value : 0, decimals);
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(rounded);
}

function formatEuroEs(value: number): string {
  return `${formatNumberEs(value, 2)} €`;
}

function createTrialItem(
  appliance: Appliance,
  isExample = false
): TrialItem {
  const cycleCfg = CYCLE_APPLIANCE_CONFIG[appliance.id];
  if (cycleCfg) {
    return {
      appliance,
      mode: "cycle",
      usesPerWeek: cycleCfg.defaultUsesPerWeek,
      cycleHours: cycleCfg.cycleHours,
      dailyHours: roundTo(
        (cycleCfg.defaultUsesPerWeek * cycleCfg.cycleHours) / 7,
        2
      ),
      quantity: 1,
      isExample,
    };
  }

  return {
    appliance,
    mode: "continuous",
    usesPerWeek: 7,
    cycleHours: appliance.recommendedDailyHours,
    dailyHours: roundTo(appliance.recommendedDailyHours, 1),
    quantity: 1,
    isExample,
  };
}

function getEffectiveDailyHours(entry: TrialItem): number {
  if (entry.mode === "cycle") {
    return Math.min(24, (entry.usesPerWeek * entry.cycleHours) / 7);
  }
  return Math.max(0, Math.min(24, entry.dailyHours));
}

export function FirstTrialView({
  preloadedApplianceId,
}: {
  preloadedApplianceId?: ApplianceIconId;
} = {}) {
  const { user, homeState, addTrialBatch, openGuestPrompt } = useAuth();
  const {
    sharedCardVtActive,
    fallbackFadeIn,
    highlightedApplianceId,
    highlightToken,
  } = useSimulateTransition();
  const searchParams = useSearchParams();
  const initialApplianceParam =
    preloadedApplianceId ?? searchParams.get("aparato");

  // Inicio limpio: si no viene aparato seleccionado desde Catálogo, empieza vacío sin inflar el total
  const [items, setItems] = useState<TrialItem[]>(() => {
    if (!initialApplianceParam) return [];
    const requested = APPLIANCES.find((a) => a.id === initialApplianceParam);
    return requested ? [createTrialItem(requested, false)] : [];
  });

  const [selectedCategory, setSelectedCategory] = useState<
    ApplianceCategory | "all"
  >("all");
  const [query, setQuery] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Tarifa con edición rápida inline
  const [pricePerKwh, setPricePerKwh] = useState<number>(DEFAULT_PRICE_PER_KWH);
  const [editingTariff, setEditingTariff] = useState(false);
  const [tariffDraft, setTariffDraft] = useState<string>(
    formatNumberEs(DEFAULT_PRICE_PER_KWH, 2)
  );

  // Control de guardado sin duplicados accidentales
  const [isSavedSnapshot, setIsSavedSnapshot] = useState(false);
  const [savedCount, setSavedCount] = useState<number>(0);

  const pickerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Map<ApplianceIconId, HTMLLIElement | null>>(
    new Map()
  );

  useEffect(() => {
    if (homeState.profile.pricePerKwh > 0) {
      const safe = roundTo(homeState.profile.pricePerKwh, 4);
      setPricePerKwh(safe);
      setTariffDraft(formatNumberEs(safe, 2));
    }
  }, [homeState.profile.pricePerKwh]);

  // Cargar aparato entrante desde ?aparato= o preloadedApplianceId
  useEffect(() => {
    if (!initialApplianceParam) return;
    const requested = APPLIANCES.find((a) => a.id === initialApplianceParam);
    if (!requested) return;
    setItems((prev) => {
      if (prev.some((entry) => entry.appliance.id === requested.id)) {
        return prev;
      }
      setIsSavedSnapshot(false);
      return [createTrialItem(requested, false), ...prev];
    });
  }, [initialApplianceParam]);

  // Mover el foco de teclado a la tarjeta seleccionada tras aterrizar desde "Simular"
  useEffect(() => {
    if (!highlightedApplianceId) return;
    const raf = window.requestAnimationFrame(() => {
      const el = cardRefs.current.get(highlightedApplianceId);
      if (el) {
        el.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [highlightedApplianceId, highlightToken, items.length]);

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
    const normalized = query
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

    return APPLIANCES.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const nameNorm = item.name
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      const catNorm = item.categoryLabel
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
      const matchesQuery =
        normalized.length === 0 ||
        nameNorm.includes(normalized) ||
        catNorm.includes(normalized);
      return matchesCategory && matchesQuery;
    }).slice(0, 8);
  }, [query, selectedCategory]);

  function markDirty() {
    setIsSavedSnapshot(false);
  }

  function addAppliance(appliance: Appliance) {
    markDirty();
    setItems((prev) => {
      const existing = prev.find((entry) => entry.appliance.id === appliance.id);
      if (existing) {
        return prev.map((entry) =>
          entry.appliance.id === appliance.id
            ? { ...entry, quantity: Math.min(20, entry.quantity + 1) }
            : entry
        );
      }
      return [createTrialItem(appliance, false), ...prev];
    });
    setQuery("");
    setDropdownOpen(false);
  }

  function applyPreset(ids: ReadonlyArray<ApplianceIconId>) {
    const nextItems: TrialItem[] = ids
      .map((id) => APPLIANCES.find((a) => a.id === id))
      .filter((a): a is Appliance => Boolean(a))
      .map((appliance) => createTrialItem(appliance, true));
    if (nextItems.length > 0) {
      markDirty();
      setItems(nextItems);
    }
  }

  function clearTrial() {
    markDirty();
    setItems([]);
  }

  function updateItemHours(id: ApplianceIconId, nextHours: number) {
    const clamped = roundTo(Math.max(0.1, Math.min(24, nextHours)), 1);
    markDirty();
    setItems((prev) =>
      prev.map((entry) =>
        entry.appliance.id === id ? { ...entry, dailyHours: clamped } : entry
      )
    );
  }

  function updateItemUsesPerWeek(id: ApplianceIconId, nextUses: number) {
    const clamped = Math.max(1, Math.min(28, Math.round(nextUses)));
    markDirty();
    setItems((prev) =>
      prev.map((entry) =>
        entry.appliance.id === id
          ? {
              ...entry,
              usesPerWeek: clamped,
              dailyHours: roundTo((clamped * entry.cycleHours) / 7, 2),
            }
          : entry
      )
    );
  }

  function updateItemQuantity(id: ApplianceIconId, delta: number) {
    markDirty();
    setItems((prev) =>
      prev.map((entry) =>
        entry.appliance.id === id
          ? {
              ...entry,
              quantity: Math.max(1, Math.min(20, entry.quantity + delta)),
            }
          : entry
      )
    );
  }

  function removeItem(id: ApplianceIconId) {
    markDirty();
    setItems((prev) => prev.filter((entry) => entry.appliance.id !== id));
  }

  function applyInlineTariff(event: React.FormEvent) {
    event.preventDefault();
    const parsed = parseFloat(tariffDraft.replace(",", "."));
    if (Number.isFinite(parsed) && parsed > 0) {
      const safe = roundTo(Math.max(0.05, Math.min(1, parsed)), 4);
      setPricePerKwh(safe);
      setTariffDraft(formatNumberEs(safe, 2));
      markDirty();
    } else {
      setTariffDraft(formatNumberEs(pricePerKwh, 2));
    }
    setEditingTariff(false);
  }

  const simulation = useMemo(() => {
    const breakdown = items.map((entry) => {
      const activeHours = getEffectiveDailyHours(entry);
      const standbyHours = Math.max(0, 24 - activeHours);
      const activeKwhDay =
        ((entry.appliance.avgWatts * activeHours) / 1000) * entry.quantity;
      const standbyKwhDay =
        ((entry.appliance.standbyWatts * standbyHours) / 1000) * entry.quantity;
      const totalKwhDay = activeKwhDay + standbyKwhDay;
      const monthlyKwh = totalKwhDay * 30;
      const monthlyCost = monthlyKwh * pricePerKwh;
      const yearlyCost = monthlyCost * 12;

      const costPerUse =
        entry.mode === "cycle"
          ? ((entry.appliance.avgWatts * entry.cycleHours) / 1000) *
            pricePerKwh *
            entry.quantity
          : totalKwhDay * pricePerKwh;

      const costPerUseLabel =
        entry.mode === "cycle" ? "por uso/ciclo" : "al día";

      return {
        ...entry,
        activeHours,
        activeKwhDay,
        standbyKwhDay,
        totalKwhDay,
        monthlyKwh,
        monthlyCost,
        yearlyCost,
        costPerUse,
        costPerUseLabel,
      };
    });

    const totalDailyKwh = breakdown.reduce((acc, b) => acc + b.totalKwhDay, 0);
    const totalStandbyDailyKwh = breakdown.reduce(
      (acc, b) => acc + b.standbyKwhDay,
      0
    );
    const totalWeeklyKwh = totalDailyKwh * 7;
    const totalMonthlyKwh = totalDailyKwh * 30;
    const totalMonthlyCost = totalMonthlyKwh * pricePerKwh;
    const totalYearlyCost = totalMonthlyCost * 12;
    const standbyMonthlyCost = totalStandbyDailyKwh * 30 * pricePerKwh;

    return {
      breakdown: breakdown.sort((a, b) => b.monthlyKwh - a.monthlyKwh),
      totalDailyKwh,
      totalWeeklyKwh,
      totalMonthlyKwh,
      totalMonthlyCost,
      totalYearlyCost,
      standbyMonthlyCost,
    };
  }, [items, pricePerKwh]);

  const topConsumer = simulation.breakdown[0] ?? null;
  const hasExampleItems = items.some((entry) => entry.isExample);

  return (
    <motion.div
      initial={fallbackFadeIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.25,
        delay: fallbackFadeIn ? 0.15 : 0,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="space-y-6 sm:space-y-8"
    >
      {/* Cabecera de la vista interactiva + tarifa editable inline */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-5 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
                Simulador interactivo rápido
              </span>

              {/* Edición en línea de la tarifa */}
              {!editingTariff ? (
                <div className="inline-flex items-center gap-2 rounded-2xl bg-[#FFFAF0] px-3 py-1 text-xs font-semibold text-[#0A192F] ring-1 ring-[#0A192F]/10">
                  <span>
                    Tu tarifa:{" "}
                    <strong className="font-extrabold text-[#0000CD]">
                      {formatNumberEs(pricePerKwh, 2)} €/kWh
                    </strong>
                  </span>
                  <span className="text-[#475569]" aria-hidden="true">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTariffDraft(formatNumberEs(pricePerKwh, 2));
                      setEditingTariff(true);
                    }}
                    className="cursor-pointer font-extrabold text-[#0000CD] hover:underline"
                  >
                    Cambiar
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={applyInlineTariff}
                  className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFFAF0] px-2.5 py-1 ring-1 ring-[#0000CD]/35"
                >
                  <label
                    htmlFor="inline-tariff-input"
                    className="text-xs font-bold text-[#475569]"
                  >
                    Tarifa:
                  </label>
                  <input
                    id="inline-tariff-input"
                    type="text"
                    inputMode="decimal"
                    value={tariffDraft}
                    onChange={(e) => setTariffDraft(e.target.value)}
                    autoFocus
                    className="w-16 rounded-xl bg-white px-2 py-1 text-center text-xs font-extrabold text-[#0000CD] outline-none ring-1 ring-[#0A192F]/12 focus:ring-[#0000CD]"
                  />
                  <span className="text-xs font-semibold text-[#475569]">
                    €/kWh
                  </span>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-xl bg-[#0000CD] px-2.5 py-1 text-xs font-bold text-white"
                  >
                    Aplicar
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingTariff(false)}
                    className="cursor-pointer rounded-xl px-1.5 py-1 text-xs font-semibold text-[#475569]"
                  >
                    ✕
                  </button>
                </form>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A192F] sm:text-4xl">
              Haz tu primera prueba
            </h1>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#475569] sm:text-base">
              Experimenta libremente añadiendo electrodomésticos: ajusta usos
              semanales o horas diarias y comprueba su coste al mes, al año y
              por ciclo.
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
                className="min-h-[44px] cursor-pointer rounded-2xl bg-[#ADD8E6]/45 px-3.5 py-2 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/80 sm:min-h-[36px]"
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
          {/* Selector para añadir aparatos */}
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
                  className="min-h-[44px] w-full rounded-2xl border border-[#ADD8E6] bg-[#ADD8E6]/25 px-3.5 py-2.5 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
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
                  className="min-h-[44px] w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 px-4 py-2.5 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/75 outline-none focus:border-[#0000CD] focus:bg-white"
                />

                {dropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Electrodomésticos disponibles"
                    className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-2xl border border-[#0A192F]/15 bg-white p-1.5 shadow-[0_24px_55px_-12px_rgba(10,25,47,0.28)]"
                  >
                    {suggestions.length > 0 ? (
                      suggestions.map((item) => {
                        const isCycle = Boolean(CYCLE_APPLIANCE_CONFIG[item.id]);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addAppliance(item)}
                            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[#ADD8E6]/30"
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
                                  {item.avgWatts} W ·{" "}
                                  {isCycle
                                    ? `${CYCLE_APPLIANCE_CONFIG[item.id]!.defaultUsesPerWeek} usos/sem`
                                    : `${formatNumberEs(item.recommendedDailyHours, 1)} h/día`}
                                </span>
                              </span>
                            </span>
                            <span className="shrink-0 rounded-xl bg-[#FFD700] px-3 py-1.5 text-xs font-extrabold text-[#0A192F]">
                              + Añadir
                            </span>
                          </button>
                        );
                      })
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
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight text-[#0A192F]">
                  2. Ajusta tu uso real ({items.length})
                </h2>
                {hasExampleItems && (
                  <span className="rounded-xl bg-[#FFD700]/35 px-2.5 py-1 text-[11px] font-bold text-[#0A192F]">
                    Ejemplo precargado
                  </span>
                )}
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearTrial}
                  className="min-h-[44px] cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold text-[#475569] transition-colors hover:bg-[#FF2D20]/10 hover:text-[#FF2D20] sm:min-h-[34px]"
                >
                  Vaciar prueba
                </button>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="mt-4 space-y-3.5">
                {items.map((entry) => {
                  const isPreloadedHighlight =
                    highlightedApplianceId === entry.appliance.id;
                  const isSharedVtCard =
                    sharedCardVtActive &&
                    (highlightedApplianceId === entry.appliance.id ||
                      preloadedApplianceId === entry.appliance.id);
                  const metrics = simulation.breakdown.find(
                    (b) => b.appliance.id === entry.appliance.id
                  );
                  const isHighConsumption =
                    (metrics?.monthlyCost ?? 0) >= 12 ||
                    (items.length > 1 &&
                      topConsumer?.appliance.id === entry.appliance.id &&
                      (metrics?.monthlyCost ?? 0) >= 6);

                  return (
                    <li
                      key={`${entry.appliance.id}-${isPreloadedHighlight ? highlightToken : "base"}`}
                      ref={(el) => {
                        cardRefs.current.set(entry.appliance.id, el);
                      }}
                      tabIndex={-1}
                      style={
                        isSharedVtCard
                          ? { viewTransitionName: "simulate-appliance-card" }
                          : undefined
                      }
                      className={`rounded-2xl border p-4 outline-none focus-visible:ring-2 focus-visible:ring-[#0000CD] ${
                        isPreloadedHighlight
                          ? "animate-gold-focus-ring border-[#FFD700] bg-[#FFFAF0]"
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
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="text-sm font-extrabold text-[#0A192F] sm:text-base">
                                {entry.appliance.name}
                              </h3>
                              <span className="rounded-xl bg-[#ADD8E6]/60 px-2.5 py-0.5 text-[11px] font-bold text-[#0A192F]">
                                {entry.appliance.avgWatts} W
                              </span>
                              {isHighConsumption && (
                                <span className="rounded-xl bg-[#FF2D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                  Alto consumo
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#475569]">
                              {entry.mode === "cycle"
                                ? `Duración media: ${formatNumberEs(entry.cycleHours, 1)} h/ciclo · `
                                : ""}
                              Coste estimado:{" "}
                              <strong className="text-[#0000CD]">
                                {formatEuroEs(metrics?.costPerUse ?? 0)}{" "}
                                {metrics?.costPerUseLabel}
                              </strong>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <span className="block text-sm font-extrabold text-[#0000CD]">
                              {formatEuroEs(metrics?.monthlyCost ?? 0)}/mes
                            </span>
                            <span className="block text-[11px] font-semibold text-[#475569]">
                              {formatNumberEs(metrics?.monthlyKwh ?? 0, 1)}{" "}
                              kWh/mes
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(entry.appliance.id)}
                            className="min-h-[44px] cursor-pointer rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#475569] ring-1 ring-[#0A192F]/10 transition-colors hover:bg-[#FF2D20]/10 hover:text-[#FF2D20] sm:min-h-[34px]"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>

                      <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-[#0A192F]/6 pt-3.5 sm:grid-cols-2">
                        {/* Control lógico según tipo de aparato: Usos/sem vs Horas/día */}
                        {entry.mode === "cycle" ? (
                          <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 ring-1 ring-[#0A192F]/8">
                            <div>
                              <span className="block text-xs font-bold text-[#0A192F]">
                                Usos / semana
                              </span>
                              <span className="block text-[11px] text-[#475569]">
                                ≈ {formatNumberEs(entry.cycleHours, 1)} h por
                                ciclo
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemUsesPerWeek(
                                    entry.appliance.id,
                                    entry.usesPerWeek - 1
                                  )
                                }
                                aria-label={`Reducir usos semanales de ${entry.appliance.name}`}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                              >
                                −
                              </button>
                              <span className="min-w-9 text-center text-sm font-extrabold tabular-nums text-[#0A192F]">
                                {entry.usesPerWeek}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemUsesPerWeek(
                                    entry.appliance.id,
                                    entry.usesPerWeek + 1
                                  )
                                }
                                aria-label={`Aumentar usos semanales de ${entry.appliance.name}`}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 ring-1 ring-[#0A192F]/8">
                            <div>
                              <span className="block text-xs font-bold text-[#0A192F]">
                                Horas / día
                              </span>
                              <span className="block text-[11px] text-[#475569]">
                                Stand-by:{" "}
                                {formatNumberEs(
                                  entry.appliance.standbyWatts,
                                  entry.appliance.standbyWatts % 1 === 0 ? 0 : 1
                                )}{" "}
                                W
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemHours(
                                    entry.appliance.id,
                                    roundTo(entry.dailyHours - 0.5, 1)
                                  )
                                }
                                aria-label={`Reducir horas de ${entry.appliance.name}`}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                              >
                                −
                              </button>
                              <span
                                aria-label={`Horas diarias de ${entry.appliance.name}`}
                                className="min-w-12 text-center text-sm font-extrabold tabular-nums text-[#0A192F]"
                              >
                                {formatNumberEs(entry.dailyHours, 1)} h
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemHours(
                                    entry.appliance.id,
                                    roundTo(entry.dailyHours + 0.5, 1)
                                  )
                                }
                                aria-label={`Aumentar horas de ${entry.appliance.name}`}
                                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        {/* Cantidad */}
                        <div className="flex items-center justify-between rounded-2xl bg-white px-3 py-2 ring-1 ring-[#0A192F]/8">
                          <span className="text-xs font-bold text-[#0A192F]">
                            Unidades
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(entry.appliance.id, -1)
                              }
                              aria-label={`Reducir unidades de ${entry.appliance.name}`}
                              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                            >
                              −
                            </button>
                            <span className="min-w-7 text-center text-sm font-extrabold tabular-nums text-[#0A192F]">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(entry.appliance.id, 1)
                              }
                              aria-label={`Aumentar unidades de ${entry.appliance.name}`}
                              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/45 sm:h-9 sm:w-9"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-2xl border border-dashed border-[#0A192F]/18 bg-[#FFFAF0]/80 p-7 text-center sm:p-9">
                <p className="text-base font-extrabold text-[#0A192F]">
                  Tu prueba está vacía y lista para empezar
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#475569] sm:text-sm">
                  Busca arriba cualquier aparato de tu casa o carga un pack
                  rápido para ver en vivo cuánto gasta al mes y al año.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK_STARTERS.map((preset) => (
                    <button
                      key={`empty-${preset.label}`}
                      type="button"
                      onClick={() => applyPreset(preset.ids)}
                      className="min-h-[44px] cursor-pointer rounded-2xl bg-[#FFD700] px-4 py-2 text-xs font-extrabold text-[#0A192F] transition-transform hover:scale-[1.02]"
                    >
                      Probar {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha fija: Resultados útiles (mes, año, por uso/ciclo y consejo) */}
        <aside className="rounded-3xl border border-[#0A192F]/10 bg-white/95 p-5 shadow-[var(--shadow-apple-lg)] backdrop-blur-xs sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
              Simulación en vivo
            </span>
            <span className="text-xs font-semibold text-[#475569]">
              Tarifa:{" "}
              <strong className="font-extrabold text-[#0000CD]">
                {formatNumberEs(pricePerKwh, 2)} €/kWh
              </strong>
            </span>
          </div>

          {/* Cifra protagonista mensual + proyección anual */}
          <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#0000CD] to-[#0A192F] p-5 text-white">
            <span className="text-xs font-semibold text-[#ADD8E6]">
              Coste mensual estimado (30 días)
            </span>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-4xl font-extrabold tracking-tight tabular-nums text-[#FFD700]">
                {formatEuroEs(simulation.totalMonthlyCost)}
              </span>
              <span className="text-sm font-semibold text-white/80">/ mes</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-2.5 text-xs">
              <span className="text-[#ADD8E6]">
                {formatNumberEs(simulation.totalMonthlyKwh, 1)} kWh/mes ·
                Stand-by: {formatEuroEs(simulation.standbyMonthlyCost)}
              </span>
              <span className="rounded-xl bg-white/15 px-2.5 py-1 font-extrabold text-white">
                ≈ {formatEuroEs(simulation.totalYearlyCost)}/año
              </span>
            </div>
          </div>

          {/* Métricas útiles: coste por uso/ciclo + consumo semanal */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#FFFAF0] p-3.5 ring-1 ring-[#0A192F]/6">
              <span className="block text-xs font-semibold text-[#475569]">
                {topConsumer
                  ? `Coste ${topConsumer.costPerUseLabel}`
                  : "Coste por uso/ciclo"}
              </span>
              <span className="mt-1 block text-lg font-extrabold tabular-nums text-[#0000CD]">
                {topConsumer ? formatEuroEs(topConsumer.costPerUse) : "0,00 €"}
              </span>
              {topConsumer && (
                <span className="block truncate text-[11px] font-medium text-[#475569]">
                  {topConsumer.appliance.name}
                </span>
              )}
            </div>
            <div className="rounded-2xl bg-[#FFFAF0] p-3.5 ring-1 ring-[#0A192F]/6">
              <span className="block text-xs font-semibold text-[#475569]">
                Consumo semanal
              </span>
              <span className="mt-1 block text-lg font-extrabold tabular-nums text-[#0A192F]">
                {formatNumberEs(simulation.totalWeeklyKwh, 1)} kWh
              </span>
              <span className="block text-[11px] font-medium text-[#475569]">
                {formatNumberEs(simulation.totalDailyKwh, 2)} kWh/día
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
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-bold text-[#0A192F]">
                          {entry.appliance.name}
                          {entry.quantity > 1 ? ` ×${entry.quantity}` : ""}
                        </span>
                        <span className="shrink-0 font-semibold text-[#475569]">
                          {formatEuroEs(entry.monthlyCost)} ({pct} %)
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

          {/* Consejo destacado ligado al aparato que más gasta */}
          {topConsumer && (
            <div className="mt-5 rounded-2xl border border-[#FF2D20]/20 bg-[#FFFAF0] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#0A192F]">
                  Mayor impacto: {topConsumer.appliance.name}
                </span>
                <span className="rounded-xl bg-[#FF2D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
                  Alto consumo
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#475569]">
                {topConsumer.appliance.savingTip}
              </p>
            </div>
          )}

          {/* Guardar en Mi Hogar (evita duplicados deshabilitándose hasta modificar algo) */}
          <div className="mt-5 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={items.length === 0 || isSavedSnapshot}
              onClick={() => {
                if (items.length === 0 || isSavedSnapshot) return;
                if (!user) {
                  openGuestPrompt(
                    "Crea una cuenta gratuita o entra con Google para guardar estos electrodomésticos en Mi Hogar y conservar tus cálculos en la nube."
                  );
                  return;
                }
                const batchPayload = items.map((entry) => ({
                  appliance: entry.appliance,
                  dailyHours: getEffectiveDailyHours(entry),
                  quantity: entry.quantity,
                }));
                void addTrialBatch(batchPayload, pricePerKwh);
                setSavedCount(items.length);
                setIsSavedSnapshot(true);
              }}
              className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-extrabold shadow-xs transition-all ${
                isSavedSnapshot
                  ? "cursor-default bg-emerald-600 text-white"
                  : "cursor-pointer bg-[#FFD700] text-[#0A192F] hover:scale-[1.01] hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
              }`}
            >
              <span>
                {isSavedSnapshot
                  ? `Guardado en Mi Hogar ✓ (${savedCount})`
                  : "Guardar en Mi Hogar"}
              </span>
            </button>

            <Link
              href="/mi-hogar"
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl bg-[#ADD8E6]/55 px-4 py-2.5 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/85"
            >
              <span>Ir a Perfil / Mi Hogar</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/catalogo"
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-2xl bg-[#FFFAF0] px-4 py-2.5 text-xs font-bold text-[#0A192F] ring-1 ring-[#0A192F]/10 transition-colors hover:bg-[#ADD8E6]/30"
            >
              Explorar catálogo completo
            </Link>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
