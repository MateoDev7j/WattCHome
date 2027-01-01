"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowDown,
  ArrowRight,
  Check,
  Copy,
  Minus,
  Plus,
  Search,
  Share2,
} from "lucide-react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { AnimatedNumber } from "@/components/motion/MotionPrimitives";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { InteriorHeaderBand } from "@/components/ui/InteriorHeaderBand";
import { SparkTrigger } from "@/components/ui/SparkEffect";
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
import { EASE_EXIT, EASE_OUT_QUINT, SPRING_SMOOTH } from "@/lib/motion";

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
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  const pickerRef = useRef<HTMLDivElement | null>(null);
  const summaryRef = useRef<HTMLElement | null>(null);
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

  async function handleShareOrCopyResult() {
    if (items.length === 0) return;

    const lines = [
      `WattCHome · Estimación a 30 días (${formatNumberEs(pricePerKwh, 2)} €/kWh)`,
      `Coste mensual: ${formatEuroEs(simulation.totalMonthlyCost)} (${formatNumberEs(simulation.totalMonthlyKwh, 1)} kWh/mes · ≈ ${formatEuroEs(simulation.totalYearlyCost)}/año)`,
      `Stand-by incluido: ${formatEuroEs(simulation.standbyMonthlyCost)}/mes`,
      ...(topConsumer
        ? [
            `Mayor consumo: ${topConsumer.appliance.name} (${formatEuroEs(topConsumer.monthlyCost)}/mes)`,
          ]
        : []),
      "",
      "Desglose:",
      ...simulation.breakdown.map(
        (b) =>
          `- ${b.appliance.name}${b.quantity > 1 ? ` ×${b.quantity}` : ""}: ${formatEuroEs(b.monthlyCost)}/mes (${formatNumberEs(b.monthlyKwh, 1)} kWh)`
      ),
    ];
    const summaryText = lines.join("\n");

    try {
      if (
        typeof navigator !== "undefined" &&
        typeof navigator.share === "function" &&
        window.matchMedia("(max-width: 768px)").matches
      ) {
        await navigator.share({
          title: "Mi simulación eléctrica en WattCHome",
          text: summaryText,
        });
        setShareFeedback("Resultado compartido");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        setShareFeedback("Resultado copiado");
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = summaryText;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
        setShareFeedback("Resultado copiado");
      }
    } catch {
      return;
    }

    window.setTimeout(() => {
      setShareFeedback(null);
    }, 2400);
  }

  return (
    <motion.div
      initial={fallbackFadeIn ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{
        duration: 0.25,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="min-h-screen bg-[#071324] pb-16 text-[#F7F3E8] lg:pb-0"
    >
      {/* Banda azul marino de cabecera con difuminado/dither estilo Inicio */}
      <InteriorHeaderBand
        surface="navy"
        eyebrow="Simulador · mes de 30 días"
        title="Haz tu primera prueba"
        subtitle={
          <p>
            Añade electrodomésticos, ajusta usos semanales o horas diarias y
            calcula su coste a 30 días, al año y por ciclo sin guardar nada
            todavía.
          </p>
        }
        action={
          <AnimatePresence mode="wait" initial={false}>
            {!editingTariff ? (
              <motion.div
                key="tariff-read"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{
                  opacity: 0,
                  scale: 0.97,
                  transition: { duration: 0.12, ease: EASE_EXIT },
                }}
                transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
                className="inline-flex"
              >
                <button
                  type="button"
                  onClick={() => {
                    setTariffDraft(formatNumberEs(pricePerKwh, 2));
                    setEditingTariff(true);
                  }}
                  className="badge-pixel badge-simulador"
                >
                  <span>Tarifa</span>
                  <strong className="badge-cifra">
                    {formatNumberEs(pricePerKwh, 2)} €/kWh
                  </strong>
                  <span aria-hidden="true">|</span>
                  <span className="badge-cta">Cambiar</span>
                </button>
              </motion.div>
            ) : (
              <motion.form
                key="tariff-edit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.1, ease: EASE_EXIT },
                }}
                transition={{ duration: 0.14, ease: EASE_OUT_QUINT }}
                onSubmit={applyInlineTariff}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setTariffDraft(formatNumberEs(pricePerKwh, 2));
                    setEditingTariff(false);
                  }
                }}
                className="badge-simulador-editor"
              >
                <label
                  htmlFor="inline-tariff-input"
                  className="sr-only sm:not-sr-only sm:text-xs sm:text-[#CFE6FF]"
                >
                  Tarifa
                </label>
                <input
                  id="inline-tariff-input"
                  type="text"
                  inputMode="decimal"
                  aria-label="Tarifa eléctrica en euros por kilovatio hora"
                  value={tariffDraft}
                  onChange={(e) => setTariffDraft(e.target.value)}
                  autoFocus
                  className="h-8 w-[64px] rounded-[6px] border border-[#7DD3FC]/40 bg-[#081224] px-1.5 text-center font-mono text-xs font-bold tabular-nums text-[#F7F3E8] outline-none focus:border-[#F6D54A] focus:ring-1 focus:ring-[#F6D54A]"
                />
                <span className="shrink-0 font-mono text-xs font-semibold text-[#F6D54A]">
                  €/kWh
                </span>
                <button
                  type="submit"
                  className="press-tactile h-8 shrink-0 cursor-pointer rounded-[6px] bg-[#4ADE80] px-2.5 font-mono text-xs font-bold text-[#071324] hover:bg-[#6EE7B7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F6D54A]"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTariffDraft(formatNumberEs(pricePerKwh, 2));
                    setEditingTariff(false);
                  }}
                  className="press-tactile h-8 shrink-0 cursor-pointer rounded-[6px] border border-[#7DD3FC]/35 bg-[#0A1529] px-2.5 font-mono text-xs font-medium text-[#D4E6FA] hover:border-[#F7F3E8]/55 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4ADE80]"
                >
                  Cancelar
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        }
        bottomSlot={
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#9AB5D4]">
              Packs rápidos
            </span>
            {QUICK_STARTERS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset.ids)}
                className="press-tactile min-h-[38px] cursor-pointer whitespace-nowrap rounded-[10px] border border-[#7DD3FC]/25 bg-[#0D1C33] px-3.5 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/55 hover:bg-[#13294B] sm:min-h-[34px]"
              >
                {preset.label}
              </button>
            ))}
          </div>
        }
      />

      <div className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6 lg:px-8">
      {/* Zona interactiva en 2 columnas */}
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12">
        {/* Columna izquierda: selector + lista de aparatos */}
        <div className="space-y-6 lg:col-span-7">
          <section
            className={`relative rounded-[14px] border border-[#7DD3FC]/20 bg-[#0D1C33] p-5 shadow-[0_10px_24px_-12px_rgba(2,8,22,0.75)] sm:p-6 ${
              dropdownOpen ? "z-50" : "z-30"
            }`}
          >
            <h2 className="font-display inline-flex items-center gap-2 text-base font-semibold text-[#F7F3E8]">
              <PixelBoltGlyph
                className="h-4 w-3.5 shrink-0"
                fill="#F6D54A"
                outline="#071324"
              />
              <span>Añade electrodomésticos a la prueba</span>
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-4">
                <label
                  htmlFor="trial-category"
                  className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                >
                  Categoría
                </label>
                <CustomSelect
                  id="trial-category"
                  ariaLabel="Categoría de electrodomésticos"
                  tone="dark"
                  value={selectedCategory}
                  onChange={(next) => setSelectedCategory(next)}
                  options={[
                    { value: "all", label: "Todas" },
                    ...APPLIANCE_CATEGORIES.map((category) => ({
                      value: category.id as ApplianceCategory | "all",
                      label: category.label,
                    })),
                  ]}
                />
              </div>

              <div ref={pickerRef} className="relative sm:col-span-8">
                <label
                  htmlFor="trial-search"
                  className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                >
                  Buscar aparato
                </label>
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA8C8]"
                    strokeWidth={1.7}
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
                    className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] pl-10 pr-4 text-sm text-[#F7F3E8] placeholder:text-[#8CA8C8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
                  />
                </div>

                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -4, scale: 0.99 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{
                        opacity: 0,
                        y: -4,
                        scale: 0.99,
                        transition: { duration: 0.14, ease: EASE_EXIT },
                      }}
                      transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
                      role="listbox"
                      aria-label="Electrodomésticos disponibles"
                      className="absolute left-0 right-0 top-full z-50 mt-2 max-h-72 overflow-y-auto rounded-[14px] border border-[#7DD3FC]/26 bg-[#0D1E38] p-1.5 shadow-[0_14px_30px_-10px_rgba(2,8,22,0.8)]"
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
                              className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-[10px] px-2.5 py-2 text-left transition-colors duration-150 hover:bg-[#13294B]"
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
                                  <span className="block truncate text-sm font-semibold text-[#F7F3E8]">
                                    {item.name}
                                  </span>
                                  <span className="block font-mono text-xs tabular-nums text-[#9AB5D4]">
                                    {formatWatts(item.avgWatts)} ·{" "}
                                    {isCycle
                                      ? `${CYCLE_APPLIANCE_CONFIG[item.id]!.defaultUsesPerWeek} usos/sem`
                                      : `${formatNumberEs(item.recommendedDailyHours, 1)} h/día`}
                                  </span>
                                </span>
                              </span>
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-[8px] border border-[#4ADE80]/30 bg-[#0D7D67]/25 px-2.5 py-1 text-xs font-semibold text-[#6EE7B7]">
                                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                                <span>Añadir</span>
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <p className="px-3 py-4 text-center text-sm text-[#9AB5D4]">
                          Sin resultados para “{query}”
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </section>

          {/* Lista activa de aparatos con AnimatePresence popLayout + layout fluido */}
          <section className="relative z-10 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#F7F3E8]">
                  <PixelBoltGlyph
                    className="h-4 w-3.5 shrink-0"
                    fill="#F6D54A"
                    outline="#071324"
                  />
                  <span>Ajusta tu uso real</span>
                </h2>
                <span className="rounded-[6px] border border-[#7DD3FC]/20 bg-[#0D1C33] px-2.5 py-0.5 font-mono text-xs font-medium tabular-nums text-[#C5D8EC]">
                  {items.length}
                </span>
                {hasExampleItems && (
                  <span className="rounded-[6px] border border-[#4ADE80]/30 bg-[#0D7D67]/25 px-2.5 py-0.5 text-xs font-medium text-[#6EE7B7]">
                    Pack de ejemplo
                  </span>
                )}
              </div>

              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearTrial}
                  className="min-h-[40px] shrink-0 cursor-pointer rounded-[10px] px-2.5 text-xs font-semibold text-[#9AB5D4] transition-colors duration-150 hover:bg-[#C93B2B]/20 hover:text-[#FCA5A5] sm:min-h-[32px]"
                >
                  Vaciar
                </button>
              )}
            </div>

            {items.length > 0 ? (
              <ul className="space-y-3">
                <AnimatePresence mode="popLayout" initial={false}>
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
                      <motion.li
                        key={`${entry.appliance.id}-${isPreloadedHighlight ? highlightToken : "base"}`}
                        layout={!isSharedVtCard}
                        initial={
                          isSharedVtCard
                            ? false
                            : { opacity: 0, y: 10, scale: 0.99 }
                        }
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          scale: 0.96,
                          transition: { duration: 0.16, ease: EASE_EXIT },
                        }}
                        transition={SPRING_SMOOTH}
                        ref={(el) => {
                          cardRefs.current.set(entry.appliance.id, el);
                        }}
                        tabIndex={-1}
                        className={`rounded-[14px] border bg-[#0D1C33] p-4 shadow-[0_8px_22px_-12px_rgba(2,8,22,0.72)] outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] sm:p-5 ${
                          isPreloadedHighlight
                            ? "animate-circuit-focus-ring border-[#4ADE80]"
                            : "border-[#7DD3FC]/20"
                        }`}
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div
                              style={
                                isSharedVtCard
                                  ? {
                                      viewTransitionName:
                                        "simulate-appliance-photo",
                                    }
                                  : undefined
                              }
                              className="shrink-0"
                            >
                              <AppliancePhoto
                                id={entry.appliance.id}
                                imageUrl={entry.appliance.imageUrl}
                                alt={entry.appliance.imageAlt}
                                variant="preview"
                                priority={isSharedVtCard}
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="font-display text-[15px] font-semibold text-[#F7F3E8]">
                                  {entry.appliance.name}
                                </h3>
                                <span className="font-mono text-xs tabular-nums text-[#9AB5D4]">
                                  {formatWatts(entry.appliance.avgWatts)}
                                </span>
                                {isHighConsumption && (
                                  <span className="whitespace-nowrap rounded-[6px] border border-[#FF6B5B]/35 bg-[#C93B2B]/25 px-2 py-0.5 text-[11px] font-semibold text-[#FCA5A5]">
                                    Alto consumo
                                  </span>
                                )}
                              </div>
                              <p className="mt-1 text-xs text-[#B8CEE6]">
                                {entry.mode === "cycle"
                                  ? `${formatNumberEs(entry.cycleHours, 1)} h/ciclo · `
                                  : ""}
                                <span className="mr-1 font-mono font-medium tabular-nums text-[#F7F3E8]">
                                  {formatEuroEs(metrics?.costPerUse ?? 0)}
                                </span>
                                <span>{metrics?.costPerUseLabel}</span>
                              </p>
                            </div>
                          </div>

                          {/* Bloque derecho no comprimible */}
                          <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                            <div className="whitespace-nowrap text-left sm:text-right">
                              <span className="block font-mono text-[15px] font-semibold tabular-nums text-[#4ADE80]">
                                {formatEuroEs(metrics?.monthlyCost ?? 0)}/mes
                              </span>
                              <span className="block font-mono text-xs tabular-nums text-[#9AB5D4]">
                                {formatNumberEs(metrics?.monthlyKwh ?? 0, 1)}{" "}
                                kWh/mes
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(entry.appliance.id)}
                              aria-label={`Quitar ${entry.appliance.name}`}
                              className="press-tactile inline-flex h-10 shrink-0 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/20 bg-[#09162A] px-3 text-xs font-semibold text-[#C5D8EC] hover:border-[#FF6B5B]/50 hover:bg-[#C93B2B]/20 hover:text-[#FCA5A5] sm:h-8"
                            >
                              Quitar
                            </button>
                          </div>
                        </div>

                        {/* Controles integrados mediante divisores hairline */}
                        <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#7DD3FC]/14 pt-3.5 sm:grid-cols-2 sm:divide-x sm:divide-[#7DD3FC]/14">
                          {entry.mode === "cycle" ? (
                            <div className="flex items-center justify-between gap-2 sm:pr-3">
                              <div>
                                <span className="block text-xs font-semibold text-[#F7F3E8]">
                                  Usos / semana
                                </span>
                                <span className="block font-mono text-[11px] tabular-nums text-[#9AB5D4]">
                                  ≈ {formatNumberEs(entry.cycleHours, 1)}{" "}
                                  h/ciclo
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
                                  className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                                >
                                  <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                                <span className="min-w-8 text-center font-mono text-sm font-semibold tabular-nums text-[#F7F3E8]">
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
                                  className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                                >
                                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between gap-2 sm:pr-3">
                              <div>
                                <span className="block text-xs font-semibold text-[#F7F3E8]">
                                  Horas / día
                                </span>
                                <span className="block font-mono text-[11px] tabular-nums text-[#9AB5D4]">
                                  Stand-by{" "}
                                  {formatWatts(entry.appliance.standbyWatts)}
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
                                  className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                                >
                                  <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                                <span
                                  aria-label={`Horas diarias de ${entry.appliance.name}`}
                                  className="min-w-12 text-center font-mono text-sm font-semibold tabular-nums text-[#F7F3E8]"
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
                                  className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                                >
                                  <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 sm:pl-4">
                            <span className="text-xs font-semibold text-[#F7F3E8]">
                              Unidades
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemQuantity(entry.appliance.id, -1)
                                }
                                aria-label={`Reducir unidades de ${entry.appliance.name}`}
                                className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                              <span className="min-w-7 text-center font-mono text-sm font-semibold tabular-nums text-[#F7F3E8]">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateItemQuantity(entry.appliance.id, 1)
                                }
                                aria-label={`Aumentar unidades de ${entry.appliance.name}`}
                                className="press-tactile flex h-10 w-10 cursor-pointer items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8 sm:rounded-[8px]"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            ) : (
              <div className="flex flex-col items-center rounded-[14px] border border-[#7DD3FC]/20 bg-[#0D1C33] p-8 text-center">
                <PixelBoltGlyph
                  className="mb-2.5 h-6 w-5"
                  fill="#F6D54A"
                  outline="#071324"
                />
                <p className="font-display text-base font-semibold text-[#F7F3E8]">
                  Tu prueba está vacía
                </p>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#B8CEE6]">
                  Busca arriba cualquier aparato de tu vivienda o carga uno de
                  los packs para ver cuánto cuesta al mes (30 días) y al año.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {QUICK_STARTERS.map((preset) => (
                    <button
                      key={`empty-${preset.label}`}
                      type="button"
                      onClick={() => applyPreset(preset.ids)}
                      className="press-tactile min-h-[40px] cursor-pointer rounded-[10px] border border-[#7DD3FC]/24 bg-[#09182E] px-4 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/55 hover:bg-[#13294B]"
                    >
                      Probar {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha fija: visor de resultados con tarjeta protagonista crema tipo recibo */}
        <aside
          ref={summaryRef}
          className="rounded-[14px] border border-[#7DD3FC]/20 bg-[#0D1C33] p-5 shadow-[0_12px_28px_-14px_rgba(2,8,22,0.8)] sm:p-6 lg:sticky lg:top-24 lg:col-span-5"
        >
          <div className="flex items-center justify-between gap-2 text-xs text-[#9AB5D4]">
            <span className="font-display inline-flex items-center gap-1.5 font-semibold text-[#F7F3E8]">
              <PixelBoltGlyph
                className="h-3.5 w-3 shrink-0"
                fill="#F6D54A"
                outline="#071324"
              />
              <span>Cálculo a 30 días</span>
            </span>
            <span className="font-mono tabular-nums text-[#F6D54A]">
              {formatNumberEs(pricePerKwh, 2)} €/kWh
            </span>
          </div>

          {/* Tarjeta protagonista crema tipo recibo con líneas de recibo y separadores punteados */}
          <div className="receipt-card-cream mt-4 rounded-[14px] p-4 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#3F5249]">
                Coste mensual estimado (30 días)
              </span>
              <span
                aria-hidden="true"
                className="flex h-6 w-6 items-center justify-center rounded-[6px] bg-[#0A0E17]"
              >
                <PixelBoltGlyph
                  className="h-3.5 w-3"
                  fill="#F6D54A"
                  outline="#0A0E17"
                />
              </span>
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-mono text-3xl font-bold tracking-[-0.03em] tabular-nums text-[#0E1C16] sm:text-4xl">
                <AnimatedNumber
                  value={simulation.totalMonthlyCost}
                  formatter={formatEuroEs}
                />
              </span>
              <span className="text-sm font-medium text-[#3F5249]">/ mes</span>
            </div>

            <dl className="mt-4 divide-y divide-dotted divide-[#14213D]/30 border-t-2 border-dashed border-[#14213D]/25 text-xs">
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[#3F5249]">Consumo mensual (30 días)</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[#0E1C16]">
                  {formatNumberEs(simulation.totalMonthlyKwh, 1)} kWh
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[#3F5249]">Stand-by incluido</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[#9A5B04]">
                  {formatEuroEs(simulation.standbyMonthlyCost)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[#3F5249]">Proyección anual (12 meses)</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono font-bold tabular-nums text-[#0B6E5B]">
                  ≈{" "}
                  <AnimatedNumber
                    value={simulation.totalYearlyCost}
                    formatter={formatEuroEs}
                  />
                  /año
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="min-w-0 text-[#3F5249]">
                  <span className="block">
                    {topConsumer
                      ? `Coste ${topConsumer.costPerUseLabel}`
                      : "Coste por ciclo"}
                  </span>
                  {topConsumer && (
                    <span className="block truncate text-[11px] text-[#5A6D64]">
                      {topConsumer.appliance.name}
                    </span>
                  )}
                </dt>
                <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-[#0E1C16]">
                  <AnimatedNumber
                    value={topConsumer ? topConsumer.costPerUse : 0}
                    formatter={formatEuroEs}
                  />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 py-2">
                <dt className="text-[#3F5249]">Consumo semanal</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-[#0E1C16]">
                  {formatNumberEs(simulation.totalWeeklyKwh, 1)} kWh
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3 pt-2">
                <dt className="text-[#3F5249]">Media diaria</dt>
                <dd className="shrink-0 whitespace-nowrap font-mono font-medium tabular-nums text-[#3F5249]">
                  {formatNumberEs(simulation.totalDailyKwh, 2)} kWh/día
                </dd>
              </div>
            </dl>
          </div>

          {/* Reparto por electrodoméstico */}
          {simulation.breakdown.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-semibold text-[#B8CEE6]">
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
                        <span className="truncate font-medium text-[#F7F3E8]">
                          {entry.appliance.name}
                          {entry.quantity > 1 ? ` ×${entry.quantity}` : ""}
                        </span>
                        <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-[#C5D8EC]">
                          {formatEuroEs(entry.monthlyCost)} ({pct} %)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#172B4A]">
                        <motion.div
                          initial={false}
                          animate={{ width: `${Math.max(4, pct)}%` }}
                          transition={{ duration: 0.3, ease: EASE_OUT_QUINT }}
                          className={`h-full rounded-full ${
                            idx === 0 ? "bg-[#4ADE80]" : "bg-[#60A5FA]/70"
                          }`}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Consejo del aparato que más pesa (sin caja anidada ni pastilla decorativa) */}
          {topConsumer && (
            <div className="mt-5 border-t border-dashed border-[#7DD3FC]/20 pt-4">
              <span className="block text-xs font-semibold text-[#F6D54A]">
                Consejo · {topConsumer.appliance.name}
              </span>
              <p className="mt-1.5 text-xs leading-relaxed text-[#D4E6FA]">
                {topConsumer.appliance.savingTip}
              </p>
            </div>
          )}

          {/* Acciones inferiores: guardar, copiar/compartir resultado y navegación */}
          <div className="mt-5 flex flex-col gap-2.5">
            <SparkTrigger className="w-full">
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
                className={`press-tactile inline-flex h-11 w-full items-center justify-center gap-2 rounded-[10px] px-5 text-sm font-semibold ${
                  isSavedSnapshot
                    ? "cursor-default bg-[#117A4B] text-white"
                    : items.length === 0
                      ? "cursor-not-allowed bg-[#13243F] text-[#7D98B8]"
                      : "cursor-pointer bg-[#0D7D67] text-white hover:bg-[#0B6E5B]"
                }`}
              >
                {isSavedSnapshot && (
                  <Check
                    className="h-4 w-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {isSavedSnapshot
                    ? `Guardado en Mi Hogar (${savedCount})`
                    : "Guardar en Mi Hogar"}
                </span>
              </button>
            </SparkTrigger>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => void handleShareOrCopyResult()}
                className="press-tactile inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#7DD3FC]/24 bg-[#09182E] px-4 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B]"
              >
                {shareFeedback ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 text-[#4ADE80]"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span className="text-[#4ADE80]">{shareFeedback}</span>
                  </>
                ) : (
                  <>
                    <Copy
                      className="hidden h-3.5 w-3.5 text-[#4ADE80] sm:inline"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <Share2
                      className="h-3.5 w-3.5 text-[#4ADE80] sm:hidden"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span>Copiar o compartir resultado</span>
                  </>
                )}
              </button>
            )}

            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/mi-hogar"
                className="press-tactile inline-flex h-10 items-center justify-center gap-1 rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] px-3 text-xs font-semibold text-[#F7F3E8] hover:bg-[#13294B]"
              >
                <span>Ir a Mi Hogar</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#9AB5D4]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/catalogo"
                className="press-tactile inline-flex h-10 items-center justify-center rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] px-3 text-xs font-semibold text-[#F7F3E8] hover:bg-[#13294B]"
              >
                Ver catálogo
              </Link>
            </div>
          </div>
        </aside>
      </div>
      </div>

      {/* Barra móvil fija en vivo (390px) */}
      <AnimatePresence>
        {items.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: 16,
              transition: { duration: 0.16, ease: EASE_EXIT },
            }}
            transition={{ duration: 0.24, ease: EASE_OUT_QUINT }}
            className="receipt-card-cream fixed inset-x-4 bottom-4 z-40 rounded-[14px] p-3 lg:hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[#3F5249]">
                  Estimación 30 días ({items.length})
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-lg font-bold text-[#0E1C16]">
                    <AnimatedNumber
                      value={simulation.totalMonthlyCost}
                      formatter={formatEuroEs}
                    />
                  </span>
                  <span className="font-mono text-xs text-[#3F5249]">
                    {formatNumberEs(simulation.totalMonthlyKwh, 1)} kWh
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  summaryRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  })
                }
                className="press-tactile inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#0D7D67] px-4 text-xs font-semibold text-white hover:bg-[#0B6E5B]"
              >
                <span>Ver resumen</span>
                <ArrowDown className="h-3.5 w-3.5" strokeWidth={2} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
