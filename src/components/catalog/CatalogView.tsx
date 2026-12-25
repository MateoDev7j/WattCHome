"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { useAuth } from "@/context/AuthContext";
import {
  APPLIANCES,
  APPLIANCE_CATEGORIES,
  type Appliance,
  type ApplianceCategory,
  type ApplianceIconId,
} from "@/data/appliances";

type SortOption = "default" | "watts-desc" | "watts-asc" | "name";

export function CatalogView() {
  const { homeState, addCatalogAppliance } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    ApplianceCategory | "all"
  >("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [justAddedId, setJustAddedId] = useState<ApplianceIconId | null>(null);

  const savedIds = useMemo(
    () =>
      new Set(homeState.appliances.map((item) => item.catalogId ?? item.id)),
    [homeState.appliances]
  );

  function handleSaveToHome(appliance: Appliance) {
    void addCatalogAppliance(appliance);
    setJustAddedId(appliance.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === appliance.id ? null : current));
    }, 1800);
  }

  const filteredAppliances = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    const matched = APPLIANCES.filter((item) => {
      const matchesCategory =
        selectedCategory === "all" || item.category === selectedCategory;
      const matchesQuery =
        normalized.length === 0 ||
        item.name.toLowerCase().includes(normalized) ||
        item.categoryLabel.toLowerCase().includes(normalized) ||
        item.savingTip.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === "watts-desc") {
      return [...matched].sort((a, b) => b.avgWatts - a.avgWatts);
    }
    if (sortBy === "watts-asc") {
      return [...matched].sort((a, b) => a.avgWatts - b.avgWatts);
    }
    if (sortBy === "name") {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name, "es"));
    }
    return matched;
  }, [query, selectedCategory, sortBy]);

  return (
    <div className="space-y-8">
      {/* Cabecera y buscador inteligente */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
              Catálogo visual · España
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A192F] sm:text-4xl">
              Electrodomésticos del hogar
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Explora los {APPLIANCES.length} aparatos más comunes con potencia
              media real, consumo en stand-by y consejos prácticos de ahorro.
            </p>
          </div>

          <Link
            href="/primera-prueba"
            className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-2xl bg-[#FFD700] px-5 py-3 text-sm font-extrabold text-[#0A192F] shadow-xs transition-transform duration-300 hover:scale-[1.02] hover:brightness-95 sm:self-auto"
          >
            <span>Abrir simulador</span>
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Buscador inteligente + Ordenación */}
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
              placeholder="Busca por nombre, categoría o consejo (ej. lavadora, horno, stand-by)..."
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
              className="w-full rounded-2xl border border-[#ADD8E6] bg-[#ADD8E6]/25 px-4 py-3.5 text-sm font-semibold text-[#0A192F] outline-none transition-colors focus:border-[#0000CD] focus:bg-[#ADD8E6]/40"
            >
              <option value="default">Orden: Recomendado</option>
              <option value="watts-desc">Mayor potencia (W)</option>
              <option value="watts-asc">Menor potencia (W)</option>
              <option value="name">Alfabético (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Píldoras de categoría */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filtrar electrodomésticos por categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === "all"}
            onClick={() => setSelectedCategory("all")}
            className={`cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:text-sm ${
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
                className={`cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:text-sm ${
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
            {filteredAppliances.length}
          </strong>{" "}
          de {APPLIANCES.length} dispositivos
        </p>
      </section>

      {/* Rejilla de tarjetas fotorrealistas con micro-zoom */}
      {filteredAppliances.length > 0 ? (
        <section
          aria-label="Listado de electrodomésticos"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredAppliances.map((item) => (
            <article
              key={item.id}
              className="group flex flex-col justify-between rounded-3xl border border-[#0A192F]/8 bg-white/95 p-4 shadow-[var(--shadow-apple)] backdrop-blur-xs transition-transform duration-300 ease-out hover:scale-[1.03]"
            >
              <div>
                <div className="relative">
                  <AppliancePhoto
                    id={item.id}
                    imageUrl={item.imageUrl}
                    alt={item.imageAlt}
                    variant="card"
                  />
                  <span className="absolute left-3 top-3 rounded-xl bg-[#ADD8E6]/92 px-3 py-1 text-xs font-bold text-[#0A192F] backdrop-blur-sm">
                    {item.categoryLabel}
                  </span>
                  <span className="absolute bottom-3 right-3 rounded-xl bg-white/92 px-3 py-1 text-xs font-extrabold text-[#0000CD] shadow-xs backdrop-blur-sm">
                    {item.avgWatts} W
                  </span>
                </div>

                <div className="px-1 pt-4">
                  <h2 className="text-lg font-extrabold tracking-tight text-[#0A192F]">
                    {item.name}
                  </h2>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="rounded-xl bg-[#FFFAF0] px-2.5 py-1 text-xs font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
                      Uso medio: {item.recommendedDailyHours} h/día
                    </span>
                    <span className="rounded-xl bg-[#FFFAF0] px-2.5 py-1 text-xs font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
                      Stand-by: {item.standbyWatts} W
                    </span>
                  </div>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                    {item.savingTip}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#0A192F]/6 px-1 pt-3.5">
                <button
                  type="button"
                  onClick={() => handleSaveToHome(item)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                    justAddedId === item.id
                      ? "bg-[#0000CD] text-white"
                      : savedIds.has(item.id)
                        ? "bg-[#ADD8E6]/65 text-[#0A192F] hover:bg-[#FFD700]"
                        : "bg-[#FFD700] text-[#0A192F] hover:brightness-95"
                  }`}
                >
                  {justAddedId === item.id
                    ? "Guardado en Mi Hogar ✓"
                    : savedIds.has(item.id)
                      ? "+ Añadir otra unidad"
                      : "+ Guardar en Mi Hogar"}
                </button>
                <Link
                  href={`/primera-prueba?aparato=${item.id}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0000CD] transition-colors hover:text-[#0A192F]"
                >
                  <span>Simular</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-10 text-center shadow-[var(--shadow-apple)]">
          <p className="text-base font-bold text-[#0A192F]">
            No hay electrodomésticos que coincidan con “{query}”.
          </p>
          <p className="mt-1.5 text-sm text-[#475569]">
            Prueba con otra palabra o restablece el filtro de categorías.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
            className="mt-5 inline-flex cursor-pointer items-center rounded-2xl bg-[#FFD700] px-5 py-2.5 text-sm font-extrabold text-[#0A192F]"
          >
            Mostrar todos los aparatos
          </button>
        </section>
      )}
    </div>
  );
}
