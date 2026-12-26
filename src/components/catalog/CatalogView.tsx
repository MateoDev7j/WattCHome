"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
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

  // Precargamos la ruta del simulador para que la transición sea instantánea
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
            matchReason = `Coincide por categoría: ${appliance.categoryLabel}`;
          } else if (matchesTip) {
            matchReason = `Coincide en consejo: «${query.trim()}»`;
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
      {/* Cabecera, buscador y controles de ordenación */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
              Catálogo de electrodomésticos · Tarifa actual{" "}
              {currentPricePerKwh.toFixed(2).replace(".", ",")} €/kWh
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A192F] sm:text-4xl">
              Electrodomésticos del hogar
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Consulta el coste mensual aproximado de cada aparato, simúlalo al
              instante o añádelo directamente a{" "}
              <strong className="text-[#0A192F]">Mi Hogar</strong>.
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-[#FFD700] px-5 py-3 text-sm font-extrabold text-[#0A192F] shadow-xs transition-transform duration-200 hover:scale-[1.02] hover:brightness-95 sm:self-auto"
          >
            <span>Abrir simulador</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Buscador y selector de ordenación */}
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-8">
            <label htmlFor="catalog-search" className="sr-only">
              Buscar electrodoméstico
            </label>
            <input
              id="catalog-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca por aparato, categoría o palabra clave (ej. horno, lavado, stand-by)..."
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 py-3.5 pl-11 pr-4 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/75 outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
            />
            <svg
              viewBox="0 0 20 20"
              fill="none"
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0000CD]"
              aria-hidden="true"
            >
              <circle
                cx="9"
                cy="9"
                r="5.5"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="m13.5 13.5 3 3"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="md:col-span-4">
            <label htmlFor="catalog-sort" className="sr-only">
              Ordenar electrodomésticos
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="min-h-[44px] w-full rounded-2xl border border-[#ADD8E6] bg-[#ADD8E6]/25 px-4 py-3 text-sm font-semibold text-[#0A192F] outline-none transition-colors focus:border-[#0000CD] focus:bg-[#ADD8E6]/40"
            >
              <option value="default">Ordenar: Por defecto</option>
              <option value="cost-desc">Mayor gasto (€/mes)</option>
              <option value="cost-asc">Menor gasto (€/mes)</option>
            </select>
          </div>
        </div>

        {/* Filtros de categoría (área táctil >= 44px en móvil) */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`min-h-[44px] cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:min-h-[38px] sm:text-sm ${
              selectedCategory === "all"
                ? "bg-[#0000CD] text-white shadow-xs"
                : "bg-[#ADD8E6]/45 text-[#0A192F] hover:bg-[#ADD8E6]/75"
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
                className={`min-h-[44px] cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:min-h-[38px] sm:text-sm ${
                  isActive
                    ? "bg-[#0000CD] text-white shadow-xs"
                    : "bg-[#ADD8E6]/45 text-[#0A192F] hover:bg-[#ADD8E6]/75"
                }`}
              >
                {category.label}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs font-medium text-[#475569]">
          Mostrando{" "}
          <strong className="font-bold text-[#0A192F]">
            {catalogEntries.length}
          </strong>{" "}
          de {APPLIANCES.length} electrodomésticos
        </p>
      </section>

      {/* Rejilla estática responsive sin duplicados */}
      {catalogEntries.length > 0 ? (
        <section
          aria-label="Listado de electrodomésticos"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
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
                className="group flex flex-col justify-between rounded-2xl border border-[#0A192F]/10 bg-white p-4 shadow-[var(--shadow-apple)] transition-all duration-200 hover:scale-[1.02] hover:border-[#FFD700] hover:shadow-lg"
              >
                <div>
                  {/* Imagen o ilustración uniforme */}
                  <div className="relative">
                    <AppliancePhoto
                      id={item.id}
                      imageUrl={item.imageUrl}
                      alt={item.imageAlt}
                      variant="card"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-xl bg-[#ADD8E6]/92 px-2.5 py-1 text-[11px] font-bold text-[#0A192F] backdrop-blur-sm">
                      {item.categoryLabel}
                    </span>
                    {isHighConsumption && (
                      <span className="absolute right-2.5 top-2.5 rounded-xl bg-[#FF2D20] px-2.5 py-1 text-[11px] font-extrabold text-white shadow-xs">
                        Alto consumo
                      </span>
                    )}
                    <span className="absolute bottom-2.5 right-2.5 rounded-xl bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#0000CD] shadow-xs">
                      {item.avgWatts} W
                    </span>
                  </div>

                  {/* Información principal */}
                  <div className="px-0.5 pt-3.5">
                    {matchReason && (
                      <span className="mb-2 inline-flex items-center rounded-xl bg-[#FFD700]/30 px-2.5 py-0.5 text-[11px] font-bold text-[#0A192F]">
                        {matchReason}
                      </span>
                    )}

                    <h2 className="text-base font-extrabold tracking-tight text-[#0A192F]">
                      {item.name}
                    </h2>

                    {/* Coste estimado mensual destacado */}
                    <div className="mt-2.5 flex items-baseline justify-between gap-2 rounded-2xl bg-[#FFFAF0] px-3 py-2 ring-1 ring-[#0A192F]/8">
                      <span className="text-[11px] font-semibold text-[#475569]">
                        Coste estimado
                      </span>
                      <span className="text-sm font-extrabold text-[#0000CD]">
                        ≈ {formatMonthlyCost(monthlyCost)}
                      </span>
                    </div>

                    {/* Uso recomendado y stand-by */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
                      <span className="rounded-xl bg-[#F8FAFC] px-2.5 py-1 ring-1 ring-[#0A192F]/6">
                        Uso: {item.recommendedDailyHours.toString().replace(".", ",")} h/día
                      </span>
                      <span className="rounded-xl bg-[#F8FAFC] px-2.5 py-1 ring-1 ring-[#0A192F]/6">
                        Stand-by: {item.standbyWatts.toString().replace(".", ",")} W
                      </span>
                    </div>

                    {/* Consejo de ahorro expandible */}
                    <div className="mt-3">
                      <p
                        className={`text-xs leading-relaxed text-[#475569] ${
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
                          className="mt-1 inline-flex min-h-[36px] cursor-pointer items-center text-xs font-bold text-[#0000CD] hover:underline sm:min-h-0 sm:text-[11px]"
                        >
                          {isTipExpanded ? "Ocultar consejo" : "Ver consejo"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Botones directos: Añadir a Mi Hogar + Simular (área táctil >= 44px en móvil) */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0A192F]/8 pt-3.5">
                  <button
                    type="button"
                    onClick={() => handleSaveToHome(item)}
                    className={`inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-xs font-extrabold transition-all sm:min-h-[38px] ${
                      isJustAdded
                        ? "bg-[#0000CD] text-white"
                        : isSaved
                          ? "bg-[#ADD8E6]/65 text-[#0A192F] hover:bg-[#FFD700]"
                          : "bg-[#FFD700] text-[#0A192F] hover:brightness-95"
                    }`}
                  >
                    {isJustAdded
                      ? "Añadido ✓"
                      : isSaved
                        ? "+ Otra unidad"
                        : "+ Añadir a Mi Hogar"}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      const cardEl = e.currentTarget.closest("article");
                      triggerSimulateTransition(item.id, cardEl);
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl border border-[#0000CD]/20 bg-white px-3.5 py-2 text-xs font-extrabold text-[#0000CD] transition-colors hover:border-[#0000CD] hover:bg-[#0000CD] hover:text-white sm:min-h-[38px]"
                  >
                    <span>Simular</span>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-10 text-center shadow-[var(--shadow-apple)]">
          <p className="text-base font-bold text-[#0A192F]">
            No hay electrodomésticos que coincidan con “{query}”.
          </p>
          <p className="mt-1.5 text-sm text-[#475569]">
            Prueba con otra palabra o muestra todas las categorías.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
              setSortBy("default");
            }}
            className="mt-5 inline-flex cursor-pointer items-center rounded-2xl bg-[#FFD700] px-5 py-2.5 text-sm font-extrabold text-[#0A192F]"
          >
            Mostrar todo el catálogo
          </button>
        </section>
      )}
    </div>
  );
}
