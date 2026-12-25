"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { useAuth } from "@/context/AuthContext";
import {
  APPLIANCES,
  type Appliance,
  type ApplianceCategory,
  type ApplianceIconId,
} from "@/data/appliances";

type SortOption = "default" | "watts-desc" | "watts-asc" | "name";
type LaneId = "cocina" | "climatizacion" | "lavado" | "entretenimiento";

interface CatalogLaneConfig {
  id: LaneId;
  title: string;
  subtitle: string;
  categories: ReadonlyArray<ApplianceCategory>;
  reverse?: boolean;
  baseDuration: number;
}

const CATALOG_LANES: ReadonlyArray<CatalogLaneConfig> = [
  {
    id: "cocina",
    title: "Cocina",
    subtitle: "Frío, cocción y pequeños electrodomésticos diarios",
    categories: ["cocina"],
    reverse: false,
    baseDuration: 52,
  },
  {
    id: "climatizacion",
    title: "Climatización y agua",
    subtitle: "Confort térmico, calefacción y agua caliente sanitaria",
    categories: ["climatizacion"],
    reverse: true,
    baseDuration: 36,
  },
  {
    id: "lavado",
    title: "Lavado y limpieza",
    subtitle: "Cuidado de la ropa y mantenimiento del hogar",
    categories: ["lavado"],
    reverse: false,
    baseDuration: 32,
  },
  {
    id: "entretenimiento",
    title: "Ocio, tecnología e iluminación",
    subtitle: "Entretenimiento, teletrabajo, iluminación y cuidado personal",
    categories: ["tecnologia", "iluminacion"],
    reverse: true,
    baseDuration: 38,
  },
];

/**
 * Chispas eléctricas en zigzag amarillas/doradas rodeando todo el contorno de la tarjeta.
 */
function CardZigzagSparks({ active }: { active: boolean }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <AnimatePresence>
      {active && (
        <motion.svg
          key="zigzag-border"
          viewBox="0 0 300 410"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={
            prefersReducedMotion
              ? { opacity: 0.9 }
              : { opacity: [0, 1, 0.45, 1, 0.85, 0.25, 0] }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: 1.15, ease: "easeOut" }}
          className="pointer-events-none absolute -inset-2 z-30 h-[calc(100%+16px)] w-[calc(100%+16px)] overflow-visible"
        >
          {/* Contorno superior en zigzag */}
          <motion.path
            d="M16 8 L38 2 L54 10 L78 2 L98 11 L126 3 L148 10 L176 2 L202 10 L228 2 L254 10 L282 6"
            stroke="#000000"
            strokeWidth="4.5"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.34, ease: "easeOut" }}
          />
          <motion.path
            d="M16 8 L38 2 L54 10 L78 2 L98 11 L126 3 L148 10 L176 2 L202 10 L228 2 L254 10 L282 6"
            stroke="#FFD700"
            strokeWidth="2.6"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.34, ease: "easeOut" }}
          />

          {/* Contorno derecho en zigzag */}
          <motion.path
            d="M292 20 L298 52 L290 86 L298 124 L289 162 L298 202 L290 242 L298 286 L289 328 L297 368 L290 396"
            stroke="#000000"
            strokeWidth="4.5"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.36, delay: 0.08, ease: "easeOut" }}
          />
          <motion.path
            d="M292 20 L298 52 L290 86 L298 124 L289 162 L298 202 L290 242 L298 286 L289 328 L297 368 L290 396"
            stroke="#FFD700"
            strokeWidth="2.6"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.36, delay: 0.08, ease: "easeOut" }}
          />

          {/* Contorno inferior en zigzag */}
          <motion.path
            d="M284 402 L258 408 L234 400 L208 408 L182 399 L154 407 L128 400 L100 408 L74 400 L46 408 L18 402"
            stroke="#000000"
            strokeWidth="4.5"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.34, delay: 0.14, ease: "easeOut" }}
          />
          <motion.path
            d="M284 402 L258 408 L234 400 L208 408 L182 399 L154 407 L128 400 L100 408 L74 400 L46 408 L18 402"
            stroke="#FFD700"
            strokeWidth="2.6"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.34, delay: 0.14, ease: "easeOut" }}
          />

          {/* Contorno izquierdo en zigzag */}
          <motion.path
            d="M8 392 L2 356 L10 318 L2 280 L11 240 L2 198 L10 156 L2 114 L11 72 L3 36 L10 14"
            stroke="#000000"
            strokeWidth="4.5"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.36, delay: 0.2, ease: "easeOut" }}
          />
          <motion.path
            d="M8 392 L2 356 L10 318 L2 280 L11 240 L2 198 L10 156 L2 114 L11 72 L3 36 L10 14"
            stroke="#FFD700"
            strokeWidth="2.6"
            strokeLinejoin="miter"
            strokeLinecap="square"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.36, delay: 0.2, ease: "easeOut" }}
          />

          {/* Chispas de esquina */}
          <path
            d="M12 10 L2 2 M288 10 L298 2 M288 400 L298 408 M12 400 L2 408"
            stroke="#FFF7AE"
            strokeWidth="2.5"
            strokeLinecap="square"
          />
        </motion.svg>
      )}
    </AnimatePresence>
  );
}

export function CatalogView() {
  const { homeState, addCatalogAppliance } = useAuth();
  const [query, setQuery] = useState("");
  const [selectedLane, setSelectedLane] = useState<LaneId | "all">("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [justAddedId, setJustAddedId] = useState<ApplianceIconId | null>(null);

  // Control de pausa por carril (hover en escritorio o toque en móvil) y tarjeta energizada
  const [pausedLaneId, setPausedLaneId] = useState<LaneId | null>(null);
  const [activeCardKey, setActiveCardKey] = useState<string | null>(null);
  const lanesContainerRef = useRef<HTMLDivElement | null>(null);

  const savedIds = useMemo(
    () =>
      new Set(homeState.appliances.map((item) => item.catalogId ?? item.id)),
    [homeState.appliances]
  );

  // En móvil: si el usuario pulsa fuera de los carriles, reanuda el desplazamiento infinito
  useEffect(() => {
    function handleOutsidePointer(event: PointerEvent) {
      if (
        lanesContainerRef.current &&
        !lanesContainerRef.current.contains(event.target as Node)
      ) {
        setPausedLaneId(null);
        setActiveCardKey(null);
      }
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () =>
      document.removeEventListener("pointerdown", handleOutsidePointer);
  }, []);

  function handleSaveToHome(appliance: Appliance) {
    void addCatalogAppliance(appliance);
    setJustAddedId(appliance.id);
    window.setTimeout(() => {
      setJustAddedId((current) => (current === appliance.id ? null : current));
    }, 1800);
  }

  const lanesWithItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return CATALOG_LANES.filter(
      (lane) => selectedLane === "all" || lane.id === selectedLane
    )
      .map((lane) => {
        const matched = APPLIANCES.filter((item) => {
          const inLane = lane.categories.includes(item.category);
          const matchesQuery =
            normalized.length === 0 ||
            item.name.toLowerCase().includes(normalized) ||
            item.categoryLabel.toLowerCase().includes(normalized) ||
            item.savingTip.toLowerCase().includes(normalized);
          return inLane && matchesQuery;
        });

        let sorted = matched;
        if (sortBy === "watts-desc") {
          sorted = [...matched].sort((a, b) => b.avgWatts - a.avgWatts);
        } else if (sortBy === "watts-asc") {
          sorted = [...matched].sort((a, b) => a.avgWatts - b.avgWatts);
        } else if (sortBy === "name") {
          sorted = [...matched].sort((a, b) =>
            a.name.localeCompare(b.name, "es")
          );
        }

        // Asegura longitud suficiente para un bucle infinito fluido incluso tras filtrar
        let trackItems = sorted;
        if (sorted.length > 0 && sorted.length < 4) {
          trackItems = [...sorted, ...sorted, ...sorted];
        }

        return {
          ...lane,
          items: sorted,
          trackItems,
          duration: Math.max(
            22,
            Math.round(lane.baseDuration * (trackItems.length / Math.max(4, lane.categories.length * 5)))
          ),
        };
      })
      .filter((lane) => lane.items.length > 0);
  }, [query, selectedLane, sortBy]);

  const totalMatched = useMemo(
    () => lanesWithItems.reduce((sum, lane) => sum + lane.items.length, 0),
    [lanesWithItems]
  );

  return (
    <div className="space-y-8">
      {/* Cabecera y buscador inteligente */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
              Catálogo en 4 carriles infinitos · España
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#0A192F] sm:text-4xl">
              Electrodomésticos del hogar
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#475569] sm:text-base">
              Pasa el ratón o pulsa sobre cualquier tarjeta para pausar su
              carril, ver el destello eléctrico y guardarlo en{" "}
              <strong className="text-[#0A192F]">Mi Hogar</strong>.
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

        {/* Píldoras de los 4 carriles */}
        <div
          className="mt-5 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filtrar por carril de categoría"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedLane === "all"}
            onClick={() => setSelectedLane("all")}
            className={`cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:text-sm ${
              selectedLane === "all"
                ? "bg-[#0000CD] text-white shadow-xs"
                : "bg-[#ADD8E6]/45 text-[#0A192F] hover:bg-[#ADD8E6]/75"
            }`}
          >
            Todos los carriles ({APPLIANCES.length})
          </button>

          {CATALOG_LANES.map((lane) => {
            const isActive = selectedLane === lane.id;
            return (
              <button
                key={lane.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedLane(lane.id)}
                className={`cursor-pointer rounded-2xl px-4 py-2 text-xs font-bold transition-all duration-200 sm:text-sm ${
                  isActive
                    ? "bg-[#0000CD] text-white shadow-xs"
                    : "bg-[#ADD8E6]/45 text-[#0A192F] hover:bg-[#ADD8E6]/75"
                }`}
              >
                {lane.title}
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs font-medium text-[#475569]">
          Mostrando{" "}
          <strong className="font-bold text-[#0A192F]">{totalMatched}</strong>{" "}
          de {APPLIANCES.length} dispositivos en {lanesWithItems.length}{" "}
          {lanesWithItems.length === 1 ? "carril" : "carriles"}
        </p>
      </section>

      {/* 4 carriles horizontales en bucle infinito */}
      {lanesWithItems.length > 0 ? (
        <div ref={lanesContainerRef} className="space-y-8">
          {lanesWithItems.map((lane) => {
            const isLanePaused = pausedLaneId === lane.id;
            const trackAnimClass = lane.reverse
              ? "catalog-lane-track-reverse"
              : "catalog-lane-track";

            return (
              <section
                key={lane.id}
                aria-label={`Carril de ${lane.title}`}
                className="overflow-hidden rounded-3xl border border-[#0A192F]/8 bg-white/85 py-6 shadow-[var(--shadow-apple)] backdrop-blur-xs"
              >
                {/* Cabecera del carril */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-5 sm:px-7">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h2 className="text-xl font-extrabold tracking-tight text-[#0A192F]">
                        {lane.title}
                      </h2>
                      <span className="rounded-xl bg-[#ADD8E6]/60 px-2.5 py-0.5 text-xs font-bold text-[#0A192F]">
                        {lane.items.length} aparatos
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#475569]">
                      {lane.subtitle}
                    </p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-2xl px-3 py-1 text-[11px] font-bold transition-colors ${
                      isLanePaused
                        ? "bg-[#FFD700]/45 text-[#0A192F]"
                        : "bg-[#FFFAF0] text-[#475569] ring-1 ring-[#0A192F]/8"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isLanePaused ? "bg-[#0000CD]" : "bg-emerald-500"
                      }`}
                    />
                    {isLanePaused ? "Carril en pausa" : "Flujo continuo"}
                  </span>
                </div>

                {/* Cinta infinita con degradados laterales suaves */}
                <div className="relative overflow-hidden py-4">
                  <div className="pointer-events-none absolute inset-y-0 left-0 z-20 w-8 bg-gradient-to-r from-white/95 to-transparent sm:w-14" />
                  <div className="pointer-events-none absolute inset-y-0 right-0 z-20 w-8 bg-gradient-to-l from-white/95 to-transparent sm:w-14" />

                  <div
                    className={`flex w-max ${trackAnimClass}`}
                    style={
                      {
                        "--lane-duration": `${lane.duration}s`,
                        animationPlayState: isLanePaused ? "paused" : "running",
                      } as CSSProperties
                    }
                  >
                    {[0, 1].map((trackIndex) => (
                      <div
                        key={trackIndex}
                        aria-hidden={trackIndex === 1}
                        className="flex shrink-0 items-stretch gap-5 pr-5"
                      >
                        {lane.trackItems.map((item, idx) => {
                          const cardKey = `${lane.id}-${trackIndex}-${item.id}-${idx}`;
                          const isCardActive = activeCardKey === cardKey;

                          return (
                            <article
                              key={cardKey}
                              onMouseEnter={() => {
                                setPausedLaneId(lane.id);
                                setActiveCardKey(cardKey);
                              }}
                              onMouseLeave={() => {
                                setPausedLaneId((current) =>
                                  current === lane.id ? null : current
                                );
                                setActiveCardKey((current) =>
                                  current === cardKey ? null : current
                                );
                              }}
                              onClick={() => {
                                setPausedLaneId(lane.id);
                                setActiveCardKey(cardKey);
                              }}
                              className={`group relative flex w-[272px] shrink-0 flex-col justify-between rounded-3xl border bg-white p-4 shadow-[var(--shadow-apple)] transition-transform duration-300 ease-out sm:w-[292px] ${
                                isCardActive
                                  ? "z-20 scale-[1.03] border-[#FFD700] shadow-[0_18px_40px_-14px_rgba(10,25,47,0.28)]"
                                  : "z-10 border-[#0A192F]/8"
                              }`}
                            >
                              {/* Chispas eléctricas en zigzag rodeando todo el contorno */}
                              <CardZigzagSparks active={isCardActive} />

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
                                  <span className="absolute bottom-3 right-3 rounded-xl bg-white/95 px-3 py-1 text-xs font-extrabold text-[#0000CD] shadow-xs">
                                    {item.avgWatts} W
                                  </span>
                                </div>

                                <div className="px-1 pt-3.5">
                                  <h3 className="truncate text-base font-extrabold tracking-tight text-[#0A192F]">
                                    {item.name}
                                  </h3>

                                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-xl bg-[#FFFAF0] px-2.5 py-1 text-[11px] font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
                                      Uso: {item.recommendedDailyHours} h/día
                                    </span>
                                    <span className="rounded-xl bg-[#FFFAF0] px-2.5 py-1 text-[11px] font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
                                      Stand-by: {item.standbyWatts} W
                                    </span>
                                  </div>

                                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#475569]">
                                    {item.savingTip}
                                  </p>
                                </div>
                              </div>

                              <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#0A192F]/6 px-1 pt-3">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleSaveToHome(item);
                                  }}
                                  className={`inline-flex cursor-pointer items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-extrabold transition-all ${
                                    justAddedId === item.id
                                      ? "bg-[#0000CD] text-white"
                                      : savedIds.has(item.id)
                                        ? "bg-[#ADD8E6]/65 text-[#0A192F] hover:bg-[#FFD700]"
                                        : "bg-[#FFD700] text-[#0A192F] hover:brightness-95"
                                  }`}
                                >
                                  {justAddedId === item.id
                                    ? "Guardado ✓"
                                    : savedIds.has(item.id)
                                      ? "+ Otra unidad"
                                      : "+ Mi Hogar"}
                                </button>
                                <Link
                                  href={`/primera-prueba?aparato=${item.id}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-[#0000CD] transition-colors hover:text-[#0A192F]"
                                >
                                  <span>Simular</span>
                                  <span aria-hidden="true">→</span>
                                </Link>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-10 text-center shadow-[var(--shadow-apple)]">
          <p className="text-base font-bold text-[#0A192F]">
            No hay electrodomésticos que coincidan con “{query}”.
          </p>
          <p className="mt-1.5 text-sm text-[#475569]">
            Prueba con otra palabra o restablece el filtro de carriles.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSelectedLane("all");
            }}
            className="mt-5 inline-flex cursor-pointer items-center rounded-2xl bg-[#FFD700] px-5 py-2.5 text-sm font-extrabold text-[#0A192F]"
          >
            Mostrar todos los carriles
          </button>
        </section>
      )}
    </div>
  );
}
