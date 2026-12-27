"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Minus, Plus, Search, X } from "lucide-react";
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
import { DEFAULT_PRICE_PER_KWH, formatWatts } from "@/lib/calculator";

interface CycleConfig {
  defaultUsesPerWeek: number;
  cycleHours: number;
}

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
  usesPerWeek: number;
  cycleHours: number;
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

  const [pricePerKwh, setPricePerKwh] = useState<number>(DEFAULT_PRICE_PER_KWH);
  const [editingTariff, setEditingTariff] = useState(false);
  const [tariffDraft, setTariffDraft] = useState<string>(
    formatNumberEs(DEFAULT_PRICE_PER_KWH, 2)
  );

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
        entry.mode === "cycle" ? "por ciclo" : "al día";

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
      className="space-y-6"
    >
      {/* Cabecera limpia con tarifa inline y fila dedicada de packs rápidos */}
      <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#14181F] sm:text-3xl">
              Haz tu primera prueba
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#4E5563]">
              Añade electrodomésticos, ajusta usos semanales o horas diarias y
              comprueba su coste al mes, al año y por ciclo sin guardar nada
              todavía
            </p>
          </div>

          {/* Tarifa editable inline */}
          <div className="shrink-0">
            {!editingTariff ? (
              <div className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#14181F]/10 bg-[#F7F6F2] px-3 text-xs text-[#4E5563]">
                <span>Tarifa</span>
                <span className="font-mono font-medium tabular-nums text-[#14181F]">
                  {formatNumberEs(pricePerKwh, 2)} €/kWh
                </span>
                <span className="text-[#14181F]/20" aria-hidden="true">
                  |
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTariffDraft(formatNumberEs(pricePerKwh, 2));
                    setEditingTariff(true);
                  }}
                  className="cursor-pointer font-medium text-[#1D4ED8] underline-offset-4 hover:text-[#1E40AF] hover:underline"
                >
                  Cambiar
                </button>
              </div>
            ) : (
              <form
                onSubmit={applyInlineTariff}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#1D4ED8] bg-[#F7F6F2] px-2.5"
              >
                <label
                  htmlFor="inline-tariff-input"
                  className="text-xs text-[#4E5563]"
                >
                  Tarifa
                </label>
                <input
                  id="inline-tariff-input"
                  type="text"
                  inputMode="decimal"
                  value={tariffDraft}
                  onChange={(e) => setTariffDraft(e.target.value)}
                  autoFocus
                  className="h-7 w-16 rounded-md border border-[#14181F]/14 bg-white px-2 text-center font-mono text-xs font-medium tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                />
                <span className="font-mono text-xs text-[#636A78]">€/kWh</span>
                <button
                  type="submit"
                  className="h-7 cursor-pointer rounded-md bg-[#1D4ED8] px-2.5 text-xs font-medium text-white"
                >
                  Aplicar
                </button>
                <button
                  type="button"
                  onClick={() => setEditingTariff(false)}
                  aria-label="Cancelar edición de tarifa"
                  className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[#636A78] hover:text-[#14181F]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Fila horizontal alineada de packs rápidos */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#14181F]/8 pt-4">
          <span className="mr-1 text-xs text-[#636A78]">Packs rápidos</span>
          {QUICK_STARTERS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyPreset(preset.ids)}
              className="min-h-[40px] cursor-pointer whitespace-nowrap rounded-lg bg-[#F0EEE8] px-3.5 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:min-h-[34px]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </section>

      {/* Zona interactiva en 2 columnas */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Columna izquierda: selector + aparatos */}
        <div className="space-y-6 lg:col-span-7">
          <section
            className={`relative rounded-2xl border border-[#14181F]/8 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 ${
              dropdownOpen ? "z-50" : "z-30"
            }`}
          >
            <h2 className="text-base font-medium text-[#14181F]">
              1. Añade electrodomésticos
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label
                  htmlFor="trial-category"
                  className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
                  className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 text-sm text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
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
                  className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                >
                  Buscar aparato
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#636A78]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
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
                    placeholder="Lavadora, horno, aire acondicionado"
                    className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-[#F7F6F2] pl-10 pr-4 text-sm text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                </div>

                {dropdownOpen && (
                  <div
                    role="listbox"
                    aria-label="Electrodomésticos disponibles"
                    className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-xl border border-[#14181F]/12 bg-white p-1.5 shadow-[var(--shadow-float)]"
                  >
                    {suggestions.length > 0 ? (
                      suggestions.map((item) => {
                        const isCycle = Boolean(
                          CYCLE_APPLIANCE_CONFIG[item.id]
                        );
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addAppliance(item)}
                            className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors duration-150 hover:bg-[#F7F6F2]"
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <AppliancePhoto
                                id={item.id}
                                imageUrl={item.imageUrl}
                                alt={item.imageAlt}
                                variant="thumb"
                                className="shrink-0"
                              />
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-medium text-[#14181F]">
                                  {item.name}
                                </span>
                                <span className="block font-mono text-xs tabular-nums text-[#636A78]">
                                  {formatWatts(item.avgWatts)} ·{" "}
                                  {isCycle
                                    ? `${CYCLE_APPLIANCE_CONFIG[item.id]!.defaultUsesPerWeek} usos/sem`
                                    : `${formatNumberEs(item.recommendedDailyHours, 1)} h/día`}
                                </span>
                              </span>
                            </span>
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#F0EEE8] px-2.5 py-1 text-xs font-medium text-[#14181F]">
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              <span>Añadir</span>
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <p className="px-3 py-4 text-center text-sm text-[#636A78]">
                        Sin resultados para “{query}”
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Lista de aparatos en la prueba */}
          <section className="relative z-10 rounded-2xl border border-[#14181F]/8 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-base font-medium text-[#14181F]">
                  2. Ajusta tu uso real
                </h2>
                <span className="font-mono text-xs tabular-nums text-[#636A78]">
                  ({items.length})
                </span>
                {hasExampleItems && (
                  <span className="rounded-md bg-[#F0EEE8] px-2 py-0.5 text-xs text-[#4E5563]">
                    Pack de ejemplo
                  </span>
                )}
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearTrial}
                  className="min-h-[40px] cursor-pointer rounded-lg px-3 text-xs font-medium text-[#636A78] transition-colors duration-150 hover:bg-[#CE2C24]/8 hover:text-[#CE2C24] sm:min-h-[32px]"
                >
                  Vaciar prueba
                </button>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="mt-4 space-y-3">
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
                      className={`rounded-xl border p-4 outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                        isPreloadedHighlight
                          ? "animate-cobalt-focus-ring border-[#1D4ED8] bg-[#F7F6F2]"
                          : "border-[#14181F]/8 bg-[#F7F6F2]"
                      }`}
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex min-w-0 items-center gap-3.5">
                          <AppliancePhoto
                            id={entry.appliance.id}
                            imageUrl={entry.appliance.imageUrl}
                            alt={entry.appliance.imageAlt}
                            variant="preview"
                            className="shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-medium text-[#14181F] sm:text-[15px]">
                                {entry.appliance.name}
                              </h3>
                              <span className="font-mono text-xs tabular-nums text-[#636A78]">
                                {formatWatts(entry.appliance.avgWatts)}
                              </span>
                              {isHighConsumption && (
                                <span className="whitespace-nowrap rounded-md bg-[#CE2C24]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CE2C24]">
                                  Alto consumo
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-[#4E5563]">
                              {entry.mode === "cycle"
                                ? `${formatNumberEs(entry.cycleHours, 1)} h/ciclo · `
                                : ""}
                              <span className="font-mono tabular-nums text-[#14181F]">
                                {formatEuroEs(metrics?.costPerUse ?? 0)}
                              </span>{" "}
                              {metrics?.costPerUseLabel}
                            </p>
                          </div>
                        </div>

                        {/* Bloque derecho no comprimible: sin saltos de línea en precios */}
                        <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                          <div className="whitespace-nowrap text-left sm:text-right">
                            <span className="block font-mono text-sm font-medium tabular-nums text-[#1D4ED8]">
                              {formatEuroEs(metrics?.monthlyCost ?? 0)}/mes
                            </span>
                            <span className="block font-mono text-xs tabular-nums text-[#636A78]">
                              {formatNumberEs(metrics?.monthlyKwh ?? 0, 1)}{" "}
                              kWh/mes
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeItem(entry.appliance.id)}
                            aria-label={`Quitar ${entry.appliance.name}`}
                            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#14181F]/10 bg-white px-2.5 text-xs font-medium text-[#4E5563] transition-colors duration-150 hover:border-[#CE2C24]/30 hover:text-[#CE2C24] sm:h-8"
                          >
                            Quitar
                          </button>
                        </div>
                      </div>

                      {/* Controles de uso y unidades */}
                      <div className="mt-3.5 grid grid-cols-1 gap-3 border-t border-[#14181F]/8 pt-3.5 sm:grid-cols-2">
                        {entry.mode === "cycle" ? (
                          <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-[#14181F]/8">
                            <div>
                              <span className="block text-xs font-medium text-[#14181F]">
                                Usos / semana
                              </span>
                              <span className="block font-mono text-[11px] tabular-nums text-[#636A78]">
                                ≈ {formatNumberEs(entry.cycleHours, 1)} h/ciclo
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
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <span className="min-w-8 text-center font-mono text-sm font-medium tabular-nums text-[#14181F]">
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
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-[#14181F]/8">
                            <div>
                              <span className="block text-xs font-medium text-[#14181F]">
                                Horas / día
                              </span>
                              <span className="block font-mono text-[11px] tabular-nums text-[#636A78]">
                                Stand-by {formatWatts(entry.appliance.standbyWatts)}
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
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                              <span
                                aria-label={`Horas diarias de ${entry.appliance.name}`}
                                className="min-w-12 text-center font-mono text-sm font-medium tabular-nums text-[#14181F]"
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
                                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                              </button>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between rounded-lg bg-white px-3 py-2 ring-1 ring-[#14181F]/8">
                          <span className="text-xs font-medium text-[#14181F]">
                            Unidades
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(entry.appliance.id, -1)
                              }
                              aria-label={`Reducir unidades de ${entry.appliance.name}`}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                            <span className="min-w-7 text-center font-mono text-sm font-medium tabular-nums text-[#14181F]">
                              {entry.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateItemQuantity(entry.appliance.id, 1)
                              }
                              aria-label={`Aumentar unidades de ${entry.appliance.name}`}
                              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-xl border border-dashed border-[#14181F]/16 bg-[#F7F6F2] p-7 text-center sm:p-8">
                <p className="text-sm font-medium text-[#14181F]">
                  Tu prueba está vacía
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#4E5563]">
                  Busca arriba cualquier aparato de tu vivienda o carga uno de
                  los packs para ver cuánto cuesta al mes y al año
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK_STARTERS.map((preset) => (
                    <button
                      key={`empty-${preset.label}`}
                      type="button"
                      onClick={() => applyPreset(preset.ids)}
                      className="min-h-[40px] cursor-pointer rounded-lg border border-[#14181F]/14 bg-white px-3.5 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8]"
                    >
                      Probar {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha fija: visor de resultados */}
        <aside className="rounded-2xl border border-[#14181F]/8 bg-white p-5 shadow-[var(--shadow-card)] sm:p-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 text-xs text-[#636A78]">
            <span className="font-medium text-[#14181F]">
              Simulación en vivo
            </span>
            <span className="font-mono tabular-nums">
              {formatNumberEs(pricePerKwh, 2)} €/kWh
            </span>
          </div>

          {/* Visor de contador mate */}
          <div className="mt-4 rounded-xl bg-[#14181F] p-5 text-[#F7F6F2]">
            <span className="text-xs text-[#9CA3AF]">
              Coste mensual estimado (30 días)
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#F7F6F2] sm:text-4xl">
                {formatEuroEs(simulation.totalMonthlyCost)}
              </span>
              <span className="text-sm text-[#9CA3AF]">/ mes</span>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 font-mono text-xs tabular-nums">
              <span className="text-[#9CA3AF]">
                {formatNumberEs(simulation.totalMonthlyKwh, 1)} kWh · Stand-by{" "}
                {formatEuroEs(simulation.standbyMonthlyCost)}
              </span>
              <span className="font-medium text-[#F59E0B]">
                ≈ {formatEuroEs(simulation.totalYearlyCost)}/año
              </span>
            </div>
          </div>

          {/* Dos métricas compactas */}
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#F7F6F2] p-3.5 ring-1 ring-[#14181F]/6">
              <span className="block text-xs text-[#636A78]">
                {topConsumer
                  ? `Coste ${topConsumer.costPerUseLabel}`
                  : "Coste por ciclo"}
              </span>
              <span className="mt-1 block font-mono text-lg font-medium tabular-nums text-[#14181F]">
                {topConsumer ? formatEuroEs(topConsumer.costPerUse) : "0,00 €"}
              </span>
              {topConsumer && (
                <span className="mt-0.5 block truncate text-xs text-[#636A78]">
                  {topConsumer.appliance.name}
                </span>
              )}
            </div>
            <div className="rounded-xl bg-[#F7F6F2] p-3.5 ring-1 ring-[#14181F]/6">
              <span className="block text-xs text-[#636A78]">
                Consumo semanal
              </span>
              <span className="mt-1 block font-mono text-lg font-medium tabular-nums text-[#14181F]">
                {formatNumberEs(simulation.totalWeeklyKwh, 1)} kWh
              </span>
              <span className="mt-0.5 block font-mono text-xs tabular-nums text-[#636A78]">
                {formatNumberEs(simulation.totalDailyKwh, 2)} kWh/día
              </span>
            </div>
          </div>

          {/* Reparto por electrodoméstico: acento solo en el líder, neutro en el resto */}
          {simulation.breakdown.length > 0 && (
            <div className="mt-5 border-t border-[#14181F]/8 pt-4">
              <h3 className="text-xs font-medium text-[#4E5563]">
                Peso por electrodoméstico
              </h3>
              <ul className="mt-3 space-y-2.5">
                {simulation.breakdown.map((entry, idx) => {
                  const pct =
                    simulation.totalMonthlyKwh > 0
                      ? Math.round(
                          (entry.monthlyKwh / simulation.totalMonthlyKwh) * 100
                        )
                      : 0;
                  return (
                    <li key={entry.appliance.id} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-[#14181F]">
                          {entry.appliance.name}
                          {entry.quantity > 1 ? ` ×${entry.quantity}` : ""}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-[#4E5563]">
                          {formatEuroEs(entry.monthlyCost)} ({pct} %)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F0EEE8]">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            idx === 0 ? "bg-[#1D4ED8]" : "bg-[#9CA3AF]"
                          }`}
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Consejo del mayor impacto */}
          {topConsumer && (
            <div className="mt-5 rounded-xl border border-[#CE2C24]/20 bg-[#CE2C24]/[0.03] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#14181F]">
                  Mayor impacto: {topConsumer.appliance.name}
                </span>
                <span className="rounded-md bg-[#CE2C24]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CE2C24]">
                  Alto consumo
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4E5563]">
                {topConsumer.appliance.savingTip}
              </p>
            </div>
          )}

          {/* Acciones inferiores con contraste correcto en estado deshabilitado */}
          <div className="mt-5 flex flex-col gap-2">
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
              className={`inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-[background-color,transform] duration-150 ${
                isSavedSnapshot
                  ? "cursor-default bg-[#15803D] text-white"
                  : items.length === 0
                    ? "cursor-not-allowed bg-[#F0EEE8] text-[#636A78]"
                    : "cursor-pointer bg-[#1D4ED8] text-white hover:bg-[#1E40AF] active:scale-[0.98]"
              }`}
            >
              {isSavedSnapshot && (
                <Check className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              )}
              <span>
                {isSavedSnapshot
                  ? `Guardado en Mi Hogar (${savedCount})`
                  : "Guardar en Mi Hogar"}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/mi-hogar"
                className="inline-flex h-10 items-center justify-center gap-1 rounded-lg border border-[#14181F]/14 bg-white px-3 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8]"
              >
                <span>Ir a Mi Hogar</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#636A78]" strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <Link
                href="/catalogo"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#14181F]/14 bg-white px-3 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8]"
              >
                Ver catálogo
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </motion.div>
  );
}
