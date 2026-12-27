"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Plus, Search } from "lucide-react";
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
import {
  DEFAULT_PRICE_PER_KWH,
  formatDecimalEs,
  formatPricePerKwh,
  formatWatts,
} from "@/lib/calculator";

type SortOption = "default" | "cost-desc" | "cost-asc";

function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function estimateMonthlyCostEur(item: Appliance, pricePerKwh: number): number {
  const activeHours = Math.max(0, Math.min(24, item.recommendedDailyHours));
  const standbyHours = Math.max(0, 24 - activeHours);
  const dailyKwh =
    (item.avgWatts * activeHours + item.standbyWatts * standbyHours) / 1000;
  return dailyKwh * 30 * pricePerKwh;
}

function formatMonthlyCost(amount: number): string {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)} €/mes`;
}

interface CatalogEntry {
  appliance: Appliance;
  monthlyCost: number;
  matchReason: string | null;
}

export function CatalogView() {
  const router = useRouter();
  const { user, homeState, addCatalogAppliance, openGuestPrompt } = useAuth();
  const { triggerSimulateTransition } = useSimulateTransition();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ApplianceCategory | "all"
  >("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [justAddedId, setJustAddedId] = useState<ApplianceIconId | null>(null);
  const [expandedTips, setExpandedTips] = useState<Set<ApplianceIconId>>(
    () => new Set()
  );

  useEffect(() => {
    router.prefetch("/primera-prueba");
  }, [router]);

  const currentPricePerKwh =
    homeState.profile.pricePerKwh > 0
      ? homeState.profile.pricePerKwh
      : DEFAULT_PRICE_PER_KWH;

  const savedIds = useMemo(
    () =>
      new Set(homeState.appliances.map((item) => item.catalogId ?? item.id)),
    [homeState.appliances]
  );

  function toggleTip(id: ApplianceIconId) {
    setExpandedTips((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function handleSaveToHome(appliance: Appliance) {
    if (!user) {
      openGuestPrompt(
        `Para guardar «${appliance.name}» en Mi Hogar y conservar tus cálculos en la nube, crea una cuenta gratis o entra con Google.`
      );
      return;
    }

    void addCatalogAppliance(appliance);
    setJustAddedId(appliance.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === appliance.id ? null : current));
    }, 1800);
  }

  const catalogEntries = useMemo<CatalogEntry[]>(() => {
    const normalizedQuery = normalizeSearchText(query.trim());
    const filtered: CatalogEntry[] = [];

    for (const appliance of APPLIANCES) {
      if (
        selectedCategory !== "all" &&
        appliance.category !== selectedCategory
      ) {
        continue;
      }

      let matchReason: string | null = null;

      if (normalizedQuery.length > 0) {
        const nameNorm = normalizeSearchText(appliance.name);
        const categoryNorm = normalizeSearchText(appliance.categoryLabel);
        const tipNorm = normalizeSearchText(appliance.savingTip);

        const matchesName = nameNorm.includes(normalizedQuery);
        const matchesCategory = categoryNorm.includes(normalizedQuery);
        const matchesTip = tipNorm.includes(normalizedQuery);

        if (!matchesName && !matchesCategory && !matchesTip) {
          continue;
        }

        if (!matchesName) {
          if (matchesCategory) {
            matchReason = `Categoría: ${appliance.categoryLabel}`;
          } else if (matchesTip) {
            matchReason = `En consejo: «${query.trim()}»`;
          }
        }
      }

      filtered.push({
        appliance,
        monthlyCost: estimateMonthlyCostEur(appliance, currentPricePerKwh),
        matchReason,
      });
    }

    if (sortBy === "cost-desc") {
      return [...filtered].sort((a, b) => b.monthlyCost - a.monthlyCost);
    }
    if (sortBy === "cost-asc") {
      return [...filtered].sort((a, b) => a.monthlyCost - b.monthlyCost);
    }
    return filtered;
  }, [query, selectedCategory, sortBy, currentPricePerKwh]);

  return (
    <div className="space-y-8">
      {/* Cabecera, buscador y filtros */}
      <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#14181F] sm:text-3xl">
              Catálogo de electrodomésticos
            </h1>
            <p className="mt-1.5 text-sm text-[#4E5563]">
              Coste mensual estimado a{" "}
              <span className="font-mono font-medium tabular-nums text-[#14181F]">
                {formatPricePerKwh(currentPricePerKwh)}
              </span>
              . Simula cualquier aparato o añádelo a Mi Hogar
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98] sm:self-auto"
          >
            <span>Abrir simulador</span>
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {/* Buscador y ordenación */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar electrodoméstico
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#636A78]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar aparato o categoría"
              className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-[#F7F6F2] pl-10 pr-4 text-sm text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:bg-white focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="md:col-span-4">
            <label htmlFor="catalog-sort" className="sr-only">
              Ordenar electrodomésticos
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-white px-3.5 text-sm text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            >
              <option value="default">Orden: por defecto</option>
              <option value="cost-desc">Mayor gasto (€/mes)</option>
              <option value="cost-asc">Menor gasto (€/mes)</option>
            </select>
          </div>
        </div>

        {/* Filtros de categoría */}
        <div
          className="mt-4 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`min-h-[44px] cursor-pointer rounded-lg px-3.5 text-sm transition-colors duration-150 sm:min-h-[36px] ${
              selectedCategory === "all"
                ? "bg-[#14181F] font-medium text-white"
                : "bg-[#F0EEE8] font-normal text-[#4E5563] hover:text-[#14181F]"
            }`}
          >
            Todos ({APPLIANCES.length})
          </button>

          {APPLIANCE_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <button
                key={category.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCategory(category.id)}
                className={`min-h-[44px] cursor-pointer rounded-lg px-3.5 text-sm transition-colors duration-150 sm:min-h-[36px] ${
                  isActive
                    ? "bg-[#14181F] font-medium text-white"
                    : "bg-[#F0EEE8] font-normal text-[#4E5563] hover:text-[#14181F]"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="mt-4 font-mono text-xs tabular-nums text-[#636A78]">
          {catalogEntries.length} de {APPLIANCES.length} electrodomésticos
        </p>
      </section>

      {/* Rejilla responsive de tarjetas */}
      {catalogEntries.length > 0 ? (
        <section
          aria-label="Listado de electrodomésticos"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {catalogEntries.map(({ appliance: item, monthlyCost, matchReason }) => {
            const isTipExpanded = expandedTips.has(item.id);
            const hasLongTip = item.savingTip.length > 78;
            const isSaved = savedIds.has(item.id);
            const isJustAdded = justAddedId === item.id;
            const isHighConsumption = monthlyCost >= 12;

            return (
              <article
                key={item.id}
                data-catalog-card={item.id}
                className="flex flex-col justify-between rounded-2xl border border-[#14181F]/8 bg-white p-4 shadow-[var(--shadow-card)] transition-colors duration-150 hover:border-[#14181F]/20"
              >
                <div>
                  {/* Imagen limpia con un único dato técnico (W) sin solapes */}
                  <div className="relative">
                    <AppliancePhoto
                      id={item.id}
                      imageUrl={item.imageUrl}
                      alt={item.imageAlt}
                      variant="card"
                    />
                    <span className="absolute bottom-2 right-2 rounded-md bg-[#14181F]/85 px-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#F7F6F2]">
                      {formatWatts(item.avgWatts)}
                    </span>
                  </div>

                  {/* Metadatos separados: categoría + alerta real de alto consumo */}
                  <div className="mt-3.5 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-[#636A78]">
                      {item.categoryLabel}
                    </span>
                    {isHighConsumption && (
                      <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-md bg-[#CE2C24]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CE2C24]">
                        Alto consumo
                      </span>
                    )}
                  </div>

                  {matchReason && (
                    <p className="mt-1.5 text-xs font-medium text-[#B45309]">
                      {matchReason}
                    </p>
                  )}

                  <h2 className="mt-1 text-base font-medium leading-snug text-[#14181F]">
                    {item.name}
                  </h2>

                  {/* Lectura de coste mensual con escala ámbar (Signature) */}
                  <div className="mt-3 rounded-xl bg-[#F7F6F2] px-3 py-2.5 ring-1 ring-[#14181F]/6">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-xs text-[#636A78]">Estimado</span>
                      <span className="whitespace-nowrap font-mono text-sm font-medium tabular-nums text-[#1D4ED8]">
                        ≈ {formatMonthlyCost(monthlyCost)}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-[11px] tabular-nums text-[#636A78]">
                      {formatDecimalEs(
                        item.recommendedDailyHours,
                        item.recommendedDailyHours % 1 === 0 ? 0 : 1
                      )}{" "}
                      h/día · Stand-by {formatWatts(item.standbyWatts)}
                    </p>
                  </div>

                  {/* Consejo expandible */}
                  <div className="mt-3">
                    <p
                      className={`text-xs leading-relaxed text-[#4E5563] ${
                        isTipExpanded ? "" : "line-clamp-2"
                      }`}
                    >
                      {item.savingTip}
                    </p>
                    {hasLongTip && (
                      <button
                        type="button"
                        onClick={() => toggleTip(item.id)}
                        aria-expanded={isTipExpanded}
                        className="mt-1.5 inline-flex min-h-[36px] cursor-pointer items-center text-xs font-medium text-[#1D4ED8] underline-offset-4 hover:text-[#1E40AF] hover:underline sm:min-h-0"
                      >
                        {isTipExpanded ? "Ocultar consejo" : "Ver consejo"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Fila de acciones simétrica y en una sola línea */}
                <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#14181F]/8 pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleSaveToHome(item)}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 text-xs font-medium transition-[background-color,transform] duration-150 active:scale-[0.98] sm:min-h-[38px] ${
                      isJustAdded
                        ? "bg-[#15803D] text-white"
                        : isSaved
                          ? "bg-[#F0EEE8] text-[#14181F] hover:bg-[#E5E2D9]"
                          : "bg-[#14181F] text-white hover:bg-[#14181F]/90"
                    }`}
                  >
                    {isJustAdded ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>Añadido</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        <span>{isSaved ? "Otra unidad" : "Añadir"}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      const cardEl = e.currentTarget.closest("article");
                      triggerSimulateTransition(item.id, cardEl);
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#14181F]/14 bg-white px-2.5 text-xs font-medium text-[#1D4ED8] transition-[background-color,border-color,transform] duration-150 hover:border-[#1D4ED8]/40 hover:bg-[#1D4ED8]/5 active:scale-[0.98] sm:min-h-[38px]"
                  >
                    <span>Simular</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="rounded-2xl border border-[#14181F]/8 bg-white p-10 text-center shadow-[var(--shadow-card)]">
          <p className="text-base font-medium text-[#14181F]">
            No hay electrodomésticos que coincidan con “{query}”
          </p>
          <p className="mt-1.5 text-sm text-[#4E5563]">
            Prueba con otro término o restablece los filtros
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              setSortBy("default");
            }}
            className="mt-5 inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#14181F] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#14181F]/90"
          >
            Mostrar todo el catálogo
          </button>
        </section>
      )}
    </div>
  );
}
