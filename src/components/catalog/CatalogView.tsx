"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { LayoutGroup, motion } from "motion/react";
import { ArrowRight, Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { AnimatedHeight } from "@/components/motion/MotionPrimitives";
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
import {
  DEFAULT_PRICE_PER_KWH,
  formatDecimalEs,
  formatPricePerKwh,
  formatWatts,
} from "@/lib/calculator";
import { SPRING_SNAPPY } from "@/lib/motion";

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

  const categoryOptions: ReadonlyArray<{
    id: ApplianceCategory | "all";
    label: string;
  }> = [
    { id: "all", label: `Todos (${APPLIANCES.length})` },
    ...APPLIANCE_CATEGORIES,
  ];

  return (
    <div className="min-h-screen bg-[#071324] text-[#F7F3E8]">
      {/* Banda de cabecera azul marino con difuminado/dither estilo Inicio */}
      <InteriorHeaderBand
        surface="navy"
        eyebrow={`${APPLIANCES.length} aparatos · mes de 30 días`}
        title="Catálogo de electrodomésticos"
        subtitle={
          <p>
            Calculado como potencia × uso medio diario × 30 días a{" "}
            <span className="font-mono font-semibold tabular-nums text-[#F6D54A]">
              {formatPricePerKwh(currentPricePerKwh)}
            </span>
            . Simula cualquier aparato o añádelo a Mi Hogar.
          </p>
        }
        action={
          <SparkTrigger>
            <Link
              href="/primera-prueba"
              className="press-tactile inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[#0D7D67] px-5 text-sm font-semibold text-white hover:bg-[#0B6E5B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071324]"
            >
              <span>Abrir simulador</span>
              <ArrowRight
                className="h-4 w-4"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </Link>
          </SparkTrigger>
        }
      />

      <div className="mx-auto max-w-6xl space-y-7 px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        {/* Buscador, ordenación y chips de categorías sobre azul marino */}
        <section className="border-b border-[#7DD3FC]/16 pb-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-8">
              <label htmlFor="catalog-search" className="sr-only">
                Buscar electrodoméstico
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8CA8C8]"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <input
                id="catalog-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar aparato, categoría o consejo (ej. horno, ECO)"
                className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#09182E] pl-10 pr-10 text-sm text-[#F7F3E8] placeholder:text-[#8CA8C8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpiar búsqueda"
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-[8px] text-[#9AB5D4] hover:bg-[#13294B] hover:text-[#F7F3E8]"
                >
                  <X className="h-4 w-4" strokeWidth={1.75} />
                </button>
              )}
            </div>

            <div className="md:col-span-4">
              <label htmlFor="catalog-sort" className="sr-only">
                Ordenar electrodomésticos
              </label>
              <CustomSelect
                id="catalog-sort"
                ariaLabel="Ordenar electrodomésticos"
                tone="dark"
                value={sortBy}
                onChange={(next) => setSortBy(next)}
                options={[
                  { value: "default", label: "Orden: por defecto" },
                  { value: "cost-desc", label: "Mayor gasto (€/mes)" },
                  { value: "cost-asc", label: "Menor gasto (€/mes)" },
                ]}
              />
            </div>
          </div>

          {/* Categorías como chips (rounded-full) en rail horizontal fluido en móvil + layoutId */}
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <LayoutGroup id="catalog-category-tabs">
              <div
                className="no-scrollbar -mx-4 flex items-center gap-1.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
                role="tablist"
                aria-label="Filtrar por categoría"
              >
                {categoryOptions.map((category) => {
                  const isActive = selectedCategory === category.id;
                  return (
                    <button
                      key={category.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category.id)}
                      className={`relative min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ADE80] sm:min-h-[36px] sm:text-sm ${
                        isActive
                          ? "font-semibold text-[#0E1C16]"
                          : "border border-[#7DD3FC]/20 bg-[#0D1C33] font-medium text-[#C5D8EC] hover:border-[#7DD3FC]/40 hover:bg-[#13294B] hover:text-[#F7F3E8]"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="catalog-category-pill"
                          transition={SPRING_SNAPPY}
                          style={{ borderRadius: 9999 }}
                          className="absolute inset-0 bg-[#F7F3E8]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{category.label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <p className="shrink-0 font-mono text-xs tabular-nums text-[#9AB5D4]">
              {catalogEntries.length} de {APPLIANCES.length} aparatos
            </p>
          </div>
        </section>

        {/* Rejilla de tarjetas (14px, azul más claro #0D1C33, borde visible) */}
        {catalogEntries.length > 0 ? (
          <section
            aria-label="Listado de electrodomésticos"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {catalogEntries.map(
              ({ appliance: item, monthlyCost, matchReason }, idx) => {
                const isTipExpanded = expandedTips.has(item.id);
                const isSaved = savedIds.has(item.id);
                const isJustAdded = justAddedId === item.id;
                const isHighConsumption = monthlyCost >= 12;

                return (
                  <article
                    key={item.id}
                    data-catalog-card={item.id}
                    className="group flex flex-col justify-between overflow-hidden rounded-[14px] border border-[#7DD3FC]/18 bg-[#0D1C33] shadow-[0_8px_22px_-12px_rgba(2,8,22,0.75)] transition-colors duration-150 hover:border-[#4ADE80]/45"
                  >
                    <div>
                      {/* Cabecera multimedia con sello de rayo en hover y chip de vatios */}
                      <div
                        data-appliance-photo={item.id}
                        className="relative border-b border-[#7DD3FC]/14"
                      >
                        <AppliancePhoto
                          id={item.id}
                          imageUrl={item.imageUrl}
                          alt={item.imageAlt}
                          variant="card"
                          priority={idx < 8}
                        />
                        {/* Sello de rayo contenido al pasar el ratón (respeta prefers-reduced-motion) */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute left-2.5 top-2.5 flex h-7 w-7 scale-90 items-center justify-center rounded-[8px] border border-[#7DD3FC]/30 bg-[#07142E]/90 opacity-0 transition-[opacity,transform] duration-200 ease-[var(--ease-out-quint)] group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none"
                        >
                          <PixelBoltGlyph
                            className="h-3.5 w-3"
                            fill="#F6D54A"
                            outline="#071324"
                          />
                        </span>
                        <span className="absolute bottom-2.5 right-2.5 rounded-full border border-[#7DD3FC]/28 bg-[#07142E]/90 px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums text-[#F7F3E8] backdrop-blur-xs">
                          {formatWatts(item.avgWatts)}
                        </span>
                      </div>

                      <div className="p-4 pb-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs font-medium text-[#9AB5D4]">
                            {item.categoryLabel}
                          </span>
                          {isHighConsumption && (
                            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-[#FF6B5B]/35 bg-[#C93B2B]/25 px-2 py-0.5 text-[11px] font-semibold text-[#FCA5A5]">
                              Alto consumo
                            </span>
                          )}
                        </div>

                        {matchReason && (
                          <p className="mt-1 text-xs font-medium text-[#F6D54A]">
                            {matchReason}
                          </p>
                        )}

                        <h2 className="font-display mt-1 text-[17px] font-semibold leading-snug text-[#F7F3E8]">
                          {item.name}
                        </h2>

                        {/* Lectura de coste mensual directa (30 días) */}
                        <div className="mt-3 border-y border-[#7DD3FC]/14 py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#9AB5D4]">
                              30 días
                            </span>
                            <span className="whitespace-nowrap font-mono text-[15px] font-semibold tabular-nums text-[#4ADE80]">
                              ≈ {formatMonthlyCost(monthlyCost)}
                            </span>
                          </div>
                          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] tabular-nums text-[#9AB5D4]">
                            <span className="whitespace-nowrap">
                              {formatDecimalEs(
                                item.recommendedDailyHours,
                                item.recommendedDailyHours % 1 === 0 ? 0 : 1
                              )}{" "}
                              h/día
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="whitespace-nowrap">
                              Stand-by {formatWatts(item.standbyWatts)}
                            </span>
                          </p>
                        </div>

                        {/* Consejo de ahorro con despliegue fluido de altura (AnimatedHeight) */}
                        <div className="mt-2.5">
                          <button
                            type="button"
                            onClick={() => toggleTip(item.id)}
                            aria-expanded={isTipExpanded}
                            className="inline-flex min-h-[36px] w-full cursor-pointer items-center justify-between gap-2 text-left text-xs font-semibold text-[#6EE7B7] transition-colors duration-150 hover:text-[#A7F3D0]"
                          >
                            <span>
                              {isTipExpanded
                                ? "Ocultar consejo de ahorro"
                                : "Ver consejo de ahorro"}
                            </span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ease-[var(--ease-out-quint)] ${
                                isTipExpanded ? "rotate-180" : "rotate-0"
                              }`}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatedHeight isOpen={isTipExpanded}>
                            <p className="pt-1.5 text-xs leading-relaxed text-[#C5D8EC]">
                              {item.savingTip}
                            </p>
                          </AnimatedHeight>
                        </div>
                      </div>
                    </div>

                    {/* Acciones simétricas */}
                    <div className="grid grid-cols-2 gap-2 border-t border-[#7DD3FC]/14 bg-[#09162A] p-3">
                      <button
                        type="button"
                        onClick={() => handleSaveToHome(item)}
                        className={`press-tactile inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 text-xs font-semibold sm:min-h-[38px] ${
                          isJustAdded
                            ? "bg-[#117A4B] text-white"
                            : isSaved
                              ? "border border-[#7DD3FC]/25 bg-[#122645] text-[#F7F3E8] hover:bg-[#19325A]"
                              : "bg-[#0D7D67] text-white hover:bg-[#0B6E5B]"
                        }`}
                      >
                        {isJustAdded ? (
                          <>
                            <Check
                              className="h-3.5 w-3.5"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>Añadido</span>
                          </>
                        ) : (
                          <>
                            <Plus
                              className="h-3.5 w-3.5"
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>{isSaved ? "Otra unidad" : "Añadir"}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          const cardEl = e.currentTarget.closest("article");
                          const photoEl =
                            cardEl?.querySelector<HTMLElement>(
                              "[data-appliance-photo]"
                            ) ?? cardEl;
                          triggerSimulateTransition(item.id, photoEl);
                        }}
                        className="press-tactile inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-[10px] border border-[#7DD3FC]/24 bg-[#0D1C33] px-2.5 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/55 hover:bg-[#13294B] sm:min-h-[38px]"
                      >
                        <span>Simular</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 text-[#4ADE80]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </article>
                );
              }
            )}
          </section>
        ) : (
          <section className="flex flex-col items-center rounded-[14px] border border-[#7DD3FC]/18 bg-[#0D1C33] p-10 text-center">
            <PixelBoltGlyph
              className="mb-3 h-6 w-5"
              fill="#F6D54A"
              outline="#071324"
            />
            <p className="font-display text-base font-semibold text-[#F7F3E8]">
              No hay electrodomésticos que coincidan con “{query}”
            </p>
            <p className="mt-1.5 text-sm text-[#B8CEE6]">
              Prueba con otro término o restablece los filtros
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("all");
                setSortBy("default");
              }}
              className="press-tactile mt-5 inline-flex h-11 cursor-pointer items-center rounded-full bg-[#0D7D67] px-6 text-sm font-semibold text-white hover:bg-[#0B6E5B]"
            >
              Mostrar todo el catálogo
            </button>
          </section>
        )}
      </div>
    </div>
  );
}
