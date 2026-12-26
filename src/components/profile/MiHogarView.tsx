"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { BillsHistorySection } from "@/components/profile/BillsHistorySection";
import { HomeAnalyticsCharts } from "@/components/profile/HomeAnalyticsCharts";
import { WhatIfSimulator } from "@/components/profile/WhatIfSimulator";
import { useAuth } from "@/context/AuthContext";
import {
  APPLIANCE_CATEGORIES,
  type ApplianceCategory,
} from "@/data/appliances";
import { subscribeUserBills, type MonthlyBill } from "@/lib/bills";
import {
  DEFAULT_PRICE_PER_KWH,
  calculateHomeSummary,
  clamp,
  formatEuro,
  formatKwh,
  formatMinutesLabel,
  splitMinutes,
  type PeriodMode,
  type SavedAppliance,
  type SpaceType,
} from "@/lib/calculator";
import { downloadFamilySummaryReport } from "@/lib/familyReport";
import {
  createCustomSavedAppliance,
  downloadHomeBackupJson,
  type HomeState,
} from "@/lib/storage";

type HomeTabId = "resumen" | "aparatos" | "facturas" | "perfil";

const HOME_TABS: ReadonlyArray<{ id: HomeTabId; label: string }> = [
  { id: "resumen", label: "Resumen y Simulador" },
  { id: "aparatos", label: "Mis Aparatos" },
  { id: "facturas", label: "Facturas Luz y Agua" },
  { id: "perfil", label: "Perfil y Tarifa" },
];

const PERIOD_TABS: ReadonlyArray<{ id: PeriodMode; label: string }> = [
  { id: "diario", label: "Diario" },
  { id: "semanal", label: "Semanal" },
  { id: "mensual", label: "Mensual" },
];

export function MiHogarView() {
  const {
    user,
    isGuest,
    homeState,
    homeLoading,
    syncError,
    persistHomeState,
    openGuestPrompt,
    exitGuestMode,
    logout,
  } = useAuth();

  // Subnavegación en 4 pestañas limpias
  const [activeTab, setActiveTab] = useState<HomeTabId>("resumen");

  // Estado del formulario de perfil
  const [nameInput, setNameInput] = useState(homeState.profile.name);
  const [spaceTypeInput, setSpaceTypeInput] = useState<SpaceType>(
    homeState.profile.spaceType
  );
  const [priceInput, setPriceInput] = useState<string>(
    String(homeState.profile.pricePerKwh)
  );
  const [startDateInput, setStartDateInput] = useState<string>(
    homeState.profile.fechaInicioRegistro.slice(0, 10)
  );
  const [profileSavedToast, setProfileSavedToast] = useState(false);

  // Selector temporal
  const [period, setPeriod] = useState<PeriodMode>("mensual");

  // Historial real de facturas (Luz y Agua)
  const [bills, setBills] = useState<MonthlyBill[]>([]);

  // Desplegable de dispositivo personalizado
  const [customFormOpen, setCustomFormOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] =
    useState<ApplianceCategory>("cocina");
  const [customWatts, setCustomWatts] = useState("500");
  const [customStandbyWatts, setCustomStandbyWatts] = useState("0");
  const [customHours, setCustomHours] = useState("1");
  const [customMinutes, setCustomMinutes] = useState("0");
  const [customDaysPerWeek, setCustomDaysPerWeek] = useState(7);
  const [customError, setCustomError] = useState<string | null>(null);

  useEffect(() => {
    setNameInput(homeState.profile.name);
    setSpaceTypeInput(homeState.profile.spaceType);
    setPriceInput(String(homeState.profile.pricePerKwh));
    setStartDateInput(homeState.profile.fechaInicioRegistro.slice(0, 10));
  }, [homeState.profile]);

  useEffect(() => {
    if (!user) {
      setBills([]);
      return;
    }
    const unsubscribe = subscribeUserBills(
      user.uid,
      (nextBills) => {
        setBills(nextBills);
      },
      () => {
        // Si la colección está vacía o no existe todavía, mostramos estado vacío amable
        setBills([]);
      }
    );
    return () => unsubscribe();
  }, [user]);

  const dailySummary = useMemo(
    () => calculateHomeSummary(homeState.appliances, homeState.profile, "diario"),
    [homeState.appliances, homeState.profile]
  );

  const weeklySummary = useMemo(
    () =>
      calculateHomeSummary(homeState.appliances, homeState.profile, "semanal"),
    [homeState.appliances, homeState.profile]
  );

  const monthlySummary = useMemo(
    () =>
      calculateHomeSummary(homeState.appliances, homeState.profile, "mensual"),
    [homeState.appliances, homeState.profile]
  );

  const summary =
    period === "diario"
      ? dailySummary
      : period === "semanal"
        ? weeklySummary
        : monthlySummary;

  const metricsById = useMemo(() => {
    const map = new Map<string, (typeof summary.devices)[number]>();
    for (const item of summary.devices) {
      map.set(item.appliance.id, item);
    }
    return map;
  }, [summary.devices]);

  function persistState(nextState: HomeState) {
    if (!user) {
      openGuestPrompt(
        "Crea una cuenta gratuita o entra con Google para guardar cambios en Mi Hogar."
      );
      return;
    }
    void persistHomeState(nextState);
  }

  function handleSaveProfile(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      openGuestPrompt(
        "Crea una cuenta gratuita o entra con Google para guardar tu perfil y tu tarifa eléctrica en la nube."
      );
      return;
    }

    const parsedPrice = parseFloat(priceInput.replace(",", "."));
    const safePrice =
      Number.isFinite(parsedPrice) && parsedPrice > 0
        ? Number(clamp(parsedPrice, 0.01, 2).toFixed(4))
        : DEFAULT_PRICE_PER_KWH;

    const nextState: HomeState = {
      ...homeState,
      profile: {
        name: nameInput.trim() || "Mi Hogar",
        spaceType: spaceTypeInput,
        pricePerKwh: safePrice,
        fechaInicioRegistro:
          startDateInput || new Date().toISOString().slice(0, 10),
      },
    };

    setPriceInput(String(safePrice));
    persistState(nextState);
    setProfileSavedToast(true);
    window.setTimeout(() => setProfileSavedToast(false), 2600);
  }

  function updateAppliance(
    id: string,
    updater: (item: SavedAppliance) => SavedAppliance
  ) {
    const nextState: HomeState = {
      ...homeState,
      appliances: homeState.appliances.map((item) =>
        item.id === id ? updater(item) : item
      ),
    };
    persistState(nextState);
  }

  function removeAppliance(id: string) {
    const nextState: HomeState = {
      ...homeState,
      appliances: homeState.appliances.filter((item) => item.id !== id),
    };
    persistState(nextState);
  }

  function handleCreateCustom(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      openGuestPrompt(
        "Crea una cuenta gratuita o entra con Google para añadir aparatos personalizados en Mi Hogar."
      );
      return;
    }

    const trimmedName = customName.trim();
    const wattsNum = parseFloat(customWatts.replace(",", "."));
    const standbyNum = parseFloat(customStandbyWatts.replace(",", ".")) || 0;
    const hoursNum = Math.max(0, Math.min(24, parseInt(customHours, 10) || 0));
    const minutesNum = Math.max(
      0,
      Math.min(59, parseInt(customMinutes, 10) || 0)
    );
    const totalMinutes = Math.min(1440, hoursNum * 60 + minutesNum);

    if (!trimmedName) {
      setCustomError("Indica un nombre para el electrodoméstico.");
      return;
    }
    if (!Number.isFinite(wattsNum) || wattsNum <= 0) {
      setCustomError("Introduce una potencia válida en vatios (mayor que 0).");
      return;
    }
    if (totalMinutes <= 0) {
      setCustomError("Indica al menos algunos minutos de uso al día.");
      return;
    }

    const categoryMeta =
      APPLIANCE_CATEGORIES.find((c) => c.id === customCategory) ??
      APPLIANCE_CATEGORIES[0];

    const created = createCustomSavedAppliance({
      name: trimmedName,
      category: categoryMeta.id,
      categoryLabel: categoryMeta.label,
      watts: wattsNum,
      standbyWatts: Math.max(0, standbyNum),
      dailyMinutes: totalMinutes,
      daysPerWeek: customDaysPerWeek,
    });

    const isFirst = homeState.appliances.length === 0;
    const nextState: HomeState = {
      profile: isFirst
        ? {
            ...homeState.profile,
            fechaInicioRegistro: new Date().toISOString().slice(0, 10),
          }
        : homeState.profile,
      appliances: [created, ...homeState.appliances],
    };

    persistState(nextState);
    setCustomName("");
    setCustomWatts("500");
    setCustomStandbyWatts("0");
    setCustomHours("1");
    setCustomMinutes("0");
    setCustomDaysPerWeek(7);
    setCustomError(null);
    setCustomFormOpen(false);
  }

  const periodLabel =
    period === "diario"
      ? "Diario (1 día)"
      : period === "semanal"
        ? "Semanal (7 días)"
        : "Mensual (30 días)";

  return (
    <div className="space-y-6">
      {/* Cabecera compacta + línea aclaratoria + Subnavegación en 4 pestañas */}
      <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3.5 py-1 text-xs font-bold text-[#0A192F]">
                Perfil / Mi Hogar
              </span>
              {user?.email ? (
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFFAF0] px-3 py-1 text-xs font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {user.email}
                </span>
              ) : isGuest ? (
                <span className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFD700]/35 px-3 py-1 text-xs font-bold text-[#0A192F]">
                  Modo Invitado
                </span>
              ) : null}
            </div>

            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0A192F] sm:text-3xl">
              {homeLoading ? "Cargando tu hogar..." : homeState.profile.name}
            </h1>

            <p className="mt-1.5 inline-flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#FFFAF0] px-3 py-1.5 text-xs font-semibold text-[#475569] ring-1 ring-[#0A192F]/8">
              <strong className="text-[#0000CD]">Haz tu primera prueba</strong>{" "}
              = experimenta libremente ·{" "}
              <strong className="text-[#0A192F]">Mi Hogar</strong> = tu casa
              guardada
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start">
            <button
              type="button"
              onClick={() =>
                downloadFamilySummaryReport({
                  profile: homeState.profile,
                  userEmail: user?.email,
                  dailySummary,
                  weeklySummary,
                  monthlySummary,
                  bills,
                })
              }
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#FFD700] px-4 py-2.5 text-xs font-extrabold text-[#0A192F] shadow-xs transition-transform hover:scale-[1.02] hover:brightness-95 sm:text-sm"
            >
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  d="M6 3.5h6l3 3v10a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-12a1 1 0 0 1 1-1Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M11.5 3.5V7H15M7.5 10.5h5M7.5 13.5h3.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span>Descargar Resumen Familiar</span>
            </button>
          </div>
        </div>

        {/* Aviso amable en Modo Invitado */}
        {isGuest && !user && (
          <div className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#0000CD]/20 bg-[#ADD8E6]/25 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-semibold leading-relaxed text-[#0A192F] sm:text-sm">
              Estás explorando en <strong>Modo Invitado</strong>. Crea una
              cuenta gratuita o entra con Google para guardar tus
              electrodomésticos y facturas en la nube.
            </p>
            <button
              type="button"
              onClick={() =>
                openGuestPrompt(
                  "Crea una cuenta gratuita o entra con Google para guardar tu hogar, tus aparatos y tu historial de facturas."
                )
              }
              className="shrink-0 cursor-pointer rounded-2xl bg-[#0000CD] px-4 py-2 text-xs font-extrabold text-white transition-opacity hover:opacity-95"
            >
              Crear cuenta gratis
            </button>
          </div>
        )}

        {syncError && (
          <p
            role="alert"
            className="mt-4 rounded-2xl border border-[#FF2D20]/25 bg-[#FF2D20]/8 px-4 py-2.5 text-xs font-semibold text-[#FF2D20]"
          >
            {syncError}
          </p>
        )}

        {/* Subnavegación en 4 pestañas (área táctil >= 44px y limpio a 390px) */}
        <div
          role="tablist"
          aria-label="Secciones de Mi Hogar"
          className="mt-6 grid grid-cols-2 gap-2 border-t border-[#0A192F]/8 pt-5 lg:grid-cols-4"
        >
          {HOME_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const badgeCount =
              tab.id === "aparatos"
                ? homeState.appliances.length
                : tab.id === "facturas"
                  ? bills.length
                  : null;

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-2.5 py-2.5 text-xs font-extrabold transition-all sm:gap-2 sm:px-3.5 sm:text-sm ${
                  isActive
                    ? "bg-[#0000CD] text-white shadow-xs"
                    : "bg-[#FFFAF0] text-[#0A192F] ring-1 ring-[#0A192F]/8 hover:bg-[#ADD8E6]/45"
                }`}
              >
                <span className="truncate">{tab.label}</span>
                {badgeCount !== null && (
                  <span
                    className={`rounded-xl px-2 py-0.5 text-[11px] font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#ADD8E6]/60 text-[#0A192F]"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* PESTAÑA 1: RESUMEN Y SIMULADOR */}
      {activeTab === "resumen" && (
        <div className="space-y-6">
          <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl">
                    Resumen de consumo · {periodLabel}
                  </h2>
                  {summary.projectionBadge && (
                    <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6] px-3 py-1 text-xs font-bold text-[#0A192F]">
                      {summary.projectionBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#475569] sm:text-sm">
                  {summary.isProjection
                    ? `Llevas ${summary.elapsedDays} ${
                        summary.elapsedDays === 1 ? "día" : "días"
                      } de registro (acumulado hasta hoy: ${formatKwh(
                        summary.accumulatedKwh
                      )} · ${formatEuro(
                        summary.accumulatedCost
                      )}). Mostramos la proyección completa de ${
                        summary.targetDays
                      } días según tu media diaria.`
                    : `Cálculo real basado en ${homeState.appliances.length} electrodomésticos activos a ${homeState.profile.pricePerKwh.toFixed(
                        2
                      )} €/kWh.`}
                </p>
              </div>

              {/* Pestañas Diario / Semanal / Mensual */}
              <div
                role="tablist"
                aria-label="Selector temporal de cálculo"
                className="inline-flex self-start rounded-2xl bg-[#FFFAF0] p-1.5 ring-1 ring-[#0A192F]/10 sm:self-auto"
              >
                {PERIOD_TABS.map((tab) => {
                  const active = period === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setPeriod(tab.id)}
                      className={`min-h-[44px] cursor-pointer rounded-xl px-4 py-2 text-xs font-bold transition-all sm:min-h-[36px] sm:text-sm ${
                        active
                          ? "bg-[#0000CD] text-white shadow-xs"
                          : "text-[#0A192F]/75 hover:bg-white hover:text-[#0A192F]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tarjetas resumen */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Gasto Total (€) */}
              <div className="rounded-3xl bg-gradient-to-br from-[#0000CD] to-[#0A192F] p-6 text-white shadow-sm lg:col-span-4">
                <span className="text-xs font-semibold text-[#ADD8E6]">
                  {summary.isProjection ? "Gasto proyectado" : "Gasto total"} (
                  {period})
                </span>
                <p className="mt-2 text-4xl font-extrabold tracking-tight text-[#FFD700]">
                  {formatEuro(summary.totalCost)}
                </p>
                <div className="mt-4 space-y-1 border-t border-white/15 pt-3 text-xs text-[#ADD8E6]">
                  <p>
                    Stand-by incluido:{" "}
                    <strong className="text-white">
                      {formatEuro(summary.totalStandbyCost)}
                    </strong>
                  </p>
                  {summary.isProjection && (
                    <p>
                      Acumulado real ({summary.accumulatedDays} d):{" "}
                      <strong className="text-white">
                        {formatEuro(summary.accumulatedCost)}
                      </strong>
                    </p>
                  )}
                </div>
              </div>

              {/* Consumo Total (kWh) */}
              <div className="flex flex-col justify-between rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0] p-6 lg:col-span-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                    {summary.isProjection
                      ? "Consumo proyectado"
                      : "Consumo total"}
                  </span>
                  <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#0A192F]">
                    {formatKwh(summary.totalKwh)}
                  </p>
                </div>
                <div className="mt-4 space-y-1 border-t border-[#0A192F]/8 pt-3 text-xs text-[#475569]">
                  <p>
                    Uso activo:{" "}
                    <strong className="text-[#0A192F]">
                      {formatKwh(summary.totalActiveKwh)}
                    </strong>
                  </p>
                  <p>
                    En stand-by:{" "}
                    <strong className="text-[#0000CD]">
                      {formatKwh(summary.totalStandbyKwh)}
                    </strong>
                  </p>
                  <p>
                    Media diaria:{" "}
                    <strong className="text-[#0A192F]">
                      {formatKwh(summary.dailyAvgKwh)}
                    </strong>
                  </p>
                </div>
              </div>

              {/* Top 3 electrodomésticos que más gastan */}
              <div className="rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0] p-6 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                    Top 3 que más gastan
                  </span>
                  <span className="rounded-xl bg-[#FF2D20] px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                    Alto consumo
                  </span>
                </div>

                {summary.topConsumers.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {summary.topConsumers.map((entry, idx) => (
                      <li key={entry.appliance.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-extrabold text-[#0A192F]">
                            <span className="mr-1.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#0000CD] text-[10px] font-bold text-white">
                              {idx + 1}
                            </span>
                            {entry.appliance.name}
                            {entry.appliance.quantity > 1
                              ? ` ×${entry.appliance.quantity}`
                              : ""}
                          </span>
                          <span className="shrink-0 font-bold text-[#0000CD]">
                            {formatEuro(entry.periodCost)} (
                            {Math.round(entry.sharePercent)} %)
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#ADD8E6]/40">
                          <div
                            className="h-full rounded-full bg-[#0000CD] transition-all duration-300"
                            style={{
                              width: `${Math.max(5, Math.round(entry.sharePercent))}%`,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs leading-relaxed text-[#475569]">
                      Añade tus primeros electrodomésticos desde el catálogo o
                      crea uno personalizado para ver qué aparatos pesan más en
                      tu consumo.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("aparatos")}
                      className="cursor-pointer rounded-xl bg-[#FFD700] px-3.5 py-2 text-xs font-extrabold text-[#0A192F]"
                    >
                      Ir a Mis Aparatos →
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Gráficas de categorías (100 % exacto) y proyección */}
          <HomeAnalyticsCharts
            periodSummary={summary}
            monthlySummary={monthlySummary}
          />

          {/* Simulador "¿Y si...?" */}
          <WhatIfSimulator
            appliances={homeState.appliances}
            profile={homeState.profile}
            baselineMonthly={monthlySummary}
          />
        </div>
      )}

      {/* PESTAÑA 2: MIS APARATOS */}
      {activeTab === "aparatos" && (
        <section
          id="mis-aparatos"
          className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl">
                Mis electrodomésticos guardados ({homeState.appliances.length})
              </h2>
              <p className="mt-1 text-sm text-[#475569]">
                Ajusta unidades, horas y minutos diarios, días a la semana o
                stand-by; todo se actualiza al instante.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setCustomFormOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-2xl bg-[#FFD700] px-4 py-2.5 text-xs font-extrabold text-[#0A192F] shadow-xs transition-transform duration-200 hover:scale-[1.02] sm:text-sm"
              >
                <span>
                  {customFormOpen
                    ? "Cerrar formulario"
                    : "+ Crear personalizado"}
                </span>
              </button>
              <Link
                href="/catalogo"
                className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/55 px-4 py-2.5 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/85 sm:text-sm"
              >
                + Añadir del catálogo
              </Link>
            </div>
          </div>

          {/* Formulario desplegable para crear electrodoméstico personalizado */}
          {customFormOpen && (
            <form
              onSubmit={handleCreateCustom}
              className="mt-6 rounded-3xl border border-[#ADD8E6] bg-[#FFFAF0] p-5 sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-extrabold text-[#0A192F]">
                  Nuevo electrodoméstico personalizado
                </h3>
                <span className="rounded-xl bg-[#ADD8E6]/65 px-2.5 py-0.5 text-xs font-bold text-[#0A192F]">
                  A medida
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <label
                    htmlFor="custom-name"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Nombre del aparato
                  </label>
                  <input
                    id="custom-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Ej. Vinoteca, Depuradora piscina..."
                    className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3.5 py-2.5 text-sm font-medium text-[#0A192F] outline-none focus:border-[#0000CD]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="custom-category"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Categoría
                  </label>
                  <select
                    id="custom-category"
                    value={customCategory}
                    onChange={(e) =>
                      setCustomCategory(e.target.value as ApplianceCategory)
                    }
                    className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
                  >
                    {APPLIANCE_CATEGORIES.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label
                    htmlFor="custom-watts"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Potencia (W)
                  </label>
                  <input
                    id="custom-watts"
                    type="number"
                    min={1}
                    max={15000}
                    value={customWatts}
                    onChange={(e) => setCustomWatts(e.target.value)}
                    className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3.5 py-2.5 text-sm font-bold text-[#0000CD] outline-none focus:border-[#0000CD]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <span className="mb-1 block text-xs font-bold text-[#475569]">
                    Uso diario (h / min)
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={24}
                      value={customHours}
                      onChange={(e) => setCustomHours(e.target.value)}
                      aria-label="Horas diarias"
                      placeholder="Horas"
                      className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-bold text-[#0A192F] outline-none focus:border-[#0000CD]"
                    />
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      aria-label="Minutos diarios"
                      placeholder="Min"
                      className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-bold text-[#0A192F] outline-none focus:border-[#0000CD]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="custom-standby"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Stand-by opcional (W)
                  </label>
                  <input
                    id="custom-standby"
                    type="number"
                    min={0}
                    max={200}
                    step={0.5}
                    value={customStandbyWatts}
                    onChange={(e) => setCustomStandbyWatts(e.target.value)}
                    className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
                  />
                </div>

                <div className="lg:col-span-4">
                  <label
                    htmlFor="custom-days"
                    className="mb-1 block text-xs font-bold text-[#475569]"
                  >
                    Días de uso a la semana: {customDaysPerWeek} d/sem
                  </label>
                  <input
                    id="custom-days"
                    type="range"
                    min={1}
                    max={7}
                    value={customDaysPerWeek}
                    onChange={(e) =>
                      setCustomDaysPerWeek(Number(e.target.value))
                    }
                    className="mt-2 w-full accent-[#0000CD]"
                  />
                </div>

                <div className="flex items-end justify-end gap-2 lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomFormOpen(false);
                      setCustomError(null);
                    }}
                    className="cursor-pointer rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-[#475569] ring-1 ring-[#0A192F]/10"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="cursor-pointer rounded-2xl bg-[#FFD700] px-5 py-2.5 text-xs font-extrabold text-[#0A192F] shadow-xs transition-transform hover:scale-[1.02] sm:text-sm"
                  >
                    Guardar aparato
                  </button>
                </div>
              </div>

              {customError && (
                <p className="mt-3 text-xs font-bold text-[#FF2D20]">
                  {customError}
                </p>
              )}
            </form>
          )}

          {/* Listado de electrodomésticos guardados */}
          {homeState.appliances.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {homeState.appliances.map((item) => {
                const { hours, minutes } = splitMinutes(item.dailyMinutes);
                const metrics = metricsById.get(item.id);

                return (
                  <li
                    key={item.id}
                    className="rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0]/80 p-4 sm:p-5"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-3.5">
                        {item.catalogId ? (
                          <AppliancePhoto
                            id={item.catalogId}
                            imageUrl={item.imageUrl ?? ""}
                            alt={item.imageAlt ?? item.name}
                            variant="preview"
                            className="shrink-0"
                          />
                        ) : (
                          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#ADD8E6]/45 text-[#0000CD] ring-1 ring-[#0A192F]/8">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-7 w-7"
                              aria-hidden="true"
                            >
                              <path
                                d="M13 3 6.5 13H12l-1 8 6.5-10H12l1-8Z"
                                fill="#FFD700"
                                stroke="#0000CD"
                                strokeWidth="1.8"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </div>
                        )}

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-extrabold text-[#0A192F]">
                              {item.name}
                            </h3>
                            <span className="rounded-xl bg-[#ADD8E6]/65 px-2.5 py-0.5 text-[11px] font-bold text-[#0A192F]">
                              {item.categoryLabel}
                            </span>
                            {item.isCustom && (
                              <span className="rounded-xl bg-[#FFD700]/45 px-2.5 py-0.5 text-[11px] font-bold text-[#0A192F]">
                                Personalizado
                              </span>
                            )}
                            {(metrics?.sharePercent ?? 0) >= 30 && (
                              <span className="rounded-xl bg-[#FF2D20] px-2 py-0.5 text-[10px] font-extrabold text-white">
                                Alto consumo
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#475569]">
                            {item.watts} W ·{" "}
                            {formatMinutesLabel(item.dailyMinutes)} ·{" "}
                            {item.daysPerWeek} d/semana
                          </p>
                        </div>
                      </div>

                      {/* Coste y consumo individual + eliminar */}
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="text-left sm:text-right">
                          <span className="block text-base font-extrabold text-[#0000CD]">
                            {formatEuro(metrics?.periodCost ?? 0)}
                          </span>
                          <span className="block text-xs font-semibold text-[#475569]">
                            {formatKwh(metrics?.periodKwh ?? 0)} ({period})
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeAppliance(item.id)}
                          className="cursor-pointer rounded-xl bg-white px-3 py-2 text-xs font-bold text-[#475569] ring-1 ring-[#0A192F]/10 transition-colors hover:bg-[#FF2D20]/10 hover:text-[#FF2D20]"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>

                    {/* Controles de hábitos de uso */}
                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#0A192F]/8 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                      {/* Unidades */}
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#0A192F]/8">
                        <span className="text-xs font-bold text-[#475569]">
                          Unidades
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                quantity: Math.max(1, prev.quantity - 1),
                              }))
                            }
                            aria-label={`Reducir unidades de ${item.name}`}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/50 sm:h-8 sm:w-8 sm:text-sm"
                          >
                            −
                          </button>
                          <span className="min-w-5 text-center text-sm font-extrabold text-[#0A192F]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                quantity: Math.min(20, prev.quantity + 1),
                              }))
                            }
                            aria-label={`Aumentar unidades de ${item.name}`}
                            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-base font-bold text-[#0A192F] hover:bg-[#ADD8E6]/50 sm:h-8 sm:w-8 sm:text-sm"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Horas y minutos diarios */}
                      <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#0A192F]/8">
                        <span className="text-xs font-bold text-[#475569]">
                          Uso / día
                        </span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min={0}
                            max={24}
                            value={hours}
                            aria-label={`Horas diarias de ${item.name}`}
                            onChange={(e) => {
                              const nextH = clamp(
                                parseInt(e.target.value, 10) || 0,
                                0,
                                24
                              );
                              const nextTotal = Math.min(
                                1440,
                                nextH * 60 + (nextH === 24 ? 0 : minutes)
                              );
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                dailyMinutes: nextTotal,
                              }));
                            }}
                            className="w-11 rounded-xl bg-[#FFFAF0] py-1 text-center text-xs font-extrabold text-[#0A192F] outline-none ring-1 ring-[#0A192F]/8 focus:ring-[#0000CD]"
                          />
                          <span className="text-[11px] font-bold text-[#475569]">
                            h
                          </span>
                          <input
                            type="number"
                            min={0}
                            max={59}
                            step={5}
                            value={minutes}
                            aria-label={`Minutos diarios de ${item.name}`}
                            onChange={(e) => {
                              const nextM = clamp(
                                parseInt(e.target.value, 10) || 0,
                                0,
                                59
                              );
                              const nextTotal = Math.min(
                                1440,
                                hours * 60 + nextM
                              );
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                dailyMinutes: nextTotal,
                              }));
                            }}
                            className="w-11 rounded-xl bg-[#FFFAF0] py-1 text-center text-xs font-extrabold text-[#0A192F] outline-none ring-1 ring-[#0A192F]/8 focus:ring-[#0000CD]"
                          />
                          <span className="text-[11px] font-bold text-[#475569]">
                            min
                          </span>
                        </div>
                      </div>

                      {/* Días a la semana */}
                      <div className="flex flex-col gap-2 rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#0A192F]/8 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-xs font-bold text-[#475569]">
                          Días / sem
                        </span>
                        <div className="grid grid-cols-7 gap-1">
                          {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                            <button
                              key={day}
                              type="button"
                              onClick={() =>
                                updateAppliance(item.id, (prev) => ({
                                  ...prev,
                                  daysPerWeek: day,
                                }))
                              }
                              aria-label={`${day} días por semana para ${item.name}`}
                              className={`flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg text-xs font-bold transition-colors sm:h-7 sm:min-h-0 sm:w-6 sm:text-[11px] ${
                                item.daysPerWeek === day
                                  ? "bg-[#0000CD] text-white"
                                  : "bg-[#FFFAF0] text-[#475569] hover:bg-[#ADD8E6]/50"
                              }`}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Activar / desactivar stand-by */}
                      <div className="flex items-center justify-between rounded-2xl bg-white px-3.5 py-2.5 ring-1 ring-[#0A192F]/8">
                        <div>
                          <span className="block text-xs font-bold text-[#475569]">
                            Stand-by
                          </span>
                          <span className="block text-[11px] text-[#475569]">
                            {item.standbyWatts} W en espera
                          </span>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={item.includeStandby}
                          aria-label={`Activar o desactivar stand-by de ${item.name}`}
                          onClick={() =>
                            updateAppliance(item.id, (prev) => ({
                              ...prev,
                              includeStandby: !prev.includeStandby,
                            }))
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            item.includeStandby
                              ? "bg-[#0000CD]"
                              : "bg-[#0A192F]/20"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                              item.includeStandby
                                ? "translate-x-6"
                                : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-[#0A192F]/15 bg-[#FFFAF0]/75 p-8 text-center sm:p-10">
              <h3 className="text-base font-extrabold text-[#0A192F]">
                Todavía no tienes electrodomésticos guardados en Mi Hogar
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#475569] sm:text-sm">
                Añade aparatos desde el Catálogo, guarda tu simulación desde Haz
                tu primera prueba o crea un dispositivo personalizado.
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/catalogo"
                  className="inline-flex items-center rounded-2xl bg-[#FFD700] px-5 py-2.5 text-sm font-extrabold text-[#0A192F] shadow-xs transition-transform hover:scale-[1.02]"
                >
                  Explorar catálogo
                </Link>
                <Link
                  href="/primera-prueba"
                  className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-5 py-2.5 text-sm font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/90"
                >
                  Ir a Primera prueba
                </Link>
              </div>
            </div>
          )}
        </section>
      )}

      {/* PESTAÑA 3: FACTURAS LUZ Y AGUA */}
      {activeTab === "facturas" && (
        <BillsHistorySection
          uid={user?.uid ?? null}
          bills={bills}
          monthlyEstimate={monthlySummary}
          onGuestAttempt={() =>
            openGuestPrompt(
              "Crea una cuenta gratuita o entra con Google para guardar tu historial de facturas de luz y agua en la nube."
            )
          }
        />
      )}

      {/* PESTAÑA 4: PERFIL Y TARIFA */}
      {activeTab === "perfil" && (
        <div className="space-y-6">
          {/* Explicación sencilla de tarifa fija vs. tramos horarios */}
          <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
              Guía rápida de tarifa eléctrica
            </span>
            <h2 className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl">
              ¿Qué precio por kWh debo poner?
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#475569] sm:text-sm">
              Puedes encontrarlo en tu última factura en el apartado{" "}
              <strong className="text-[#0A192F]">Energía consumida</strong>.
              Elige según tu contrato:
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-4">
                <span className="inline-flex rounded-xl bg-[#0000CD] px-2.5 py-0.5 text-[11px] font-bold text-white">
                  Tarifa fija (24 h igual)
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  Pagas el mismo precio a cualquier hora del día. Introduce
                  directamente el precio que aparece en tu contrato (lo habitual
                  en España ronda entre{" "}
                  <strong className="text-[#0A192F]">
                    0,12 € y 0,18 €/kWh
                  </strong>
                  ).
                </p>
              </div>

              <div className="rounded-2xl border border-[#0A192F]/8 bg-[#FFFAF0] p-4">
                <span className="inline-flex rounded-xl bg-[#FFD700] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0A192F]">
                  Tarifa por tramos (PVPC o discriminación)
                </span>
                <p className="mt-2 text-xs leading-relaxed text-[#475569]">
                  El precio cambia entre horas{" "}
                  <strong className="text-[#0A192F]">valle</strong> (madrugada y
                  fines de semana, más baratas),{" "}
                  <strong className="text-[#0A192F]">llano</strong> y{" "}
                  <strong className="text-[#0A192F]">punta</strong>. Usa un
                  precio medio aproximado (ej.{" "}
                  <strong className="text-[#0A192F]">0,15 €/kWh</strong>) para
                  estimaciones realistas.
                </p>
              </div>
            </div>
          </section>

          {/* Edición de datos del hogar y tarifa */}
          <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
            <h2 className="text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl">
              Datos de tu hogar y tarifa
            </h2>
            <p className="mt-1 text-xs text-[#475569] sm:text-sm">
              Estos valores se utilizan en todos los cálculos del catálogo y de
              tu panel de consumo.
            </p>

            <form
              onSubmit={handleSaveProfile}
              className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
            >
              {/* Nombre */}
              <div className="md:col-span-3">
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Nombre del hogar
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ej. Casa de Laura"
                  className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/85 px-4 py-3 text-sm font-semibold text-[#0A192F] outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
                />
              </div>

              {/* Tipo de espacio */}
              <div className="md:col-span-3">
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]">
                  Tipo de espacio
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFFAF0] p-1 ring-1 ring-[#0A192F]/10">
                  <button
                    type="button"
                    onClick={() => setSpaceTypeInput("vivienda")}
                    className={`cursor-pointer rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                      spaceTypeInput === "vivienda"
                        ? "bg-[#0000CD] text-white shadow-xs"
                        : "text-[#0A192F]/80 hover:bg-white"
                    }`}
                  >
                    Vivienda familiar
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpaceTypeInput("oficina")}
                    className={`cursor-pointer rounded-xl px-2.5 py-2 text-xs font-bold transition-all ${
                      spaceTypeInput === "oficina"
                        ? "bg-[#0000CD] text-white shadow-xs"
                        : "text-[#0A192F]/80 hover:bg-white"
                    }`}
                  >
                    Pequeña oficina
                  </button>
                </div>
              </div>

              {/* Precio kWh */}
              <div className="md:col-span-2">
                <label
                  htmlFor="profile-price"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Tarifa (€/kWh)
                </label>
                <input
                  id="profile-price"
                  type="number"
                  min={0.01}
                  max={2}
                  step={0.01}
                  value={priceInput}
                  onChange={(e) => setPriceInput(e.target.value)}
                  className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/85 px-4 py-3 text-sm font-bold text-[#0000CD] outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
                />
              </div>

              {/* Fecha inicio registro */}
              <div className="md:col-span-2">
                <label
                  htmlFor="profile-start-date"
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Inicio registro
                </label>
                <input
                  id="profile-start-date"
                  type="date"
                  value={startDateInput}
                  onChange={(e) => setStartDateInput(e.target.value)}
                  className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/85 px-3 py-3 text-xs font-semibold text-[#0A192F] outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
                />
              </div>

              {/* Botón Guardar configuración */}
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full cursor-pointer rounded-2xl bg-[#FFD700] px-4 py-3 text-sm font-extrabold text-[#0A192F] shadow-xs transition-transform duration-200 hover:scale-[1.02] hover:brightness-95"
                >
                  Guardar cambios
                </button>
              </div>
            </form>

            {profileSavedToast && (
              <p
                role="status"
                className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[#ADD8E6]/50 px-3 py-1.5 text-xs font-bold text-[#0000CD]"
              >
                ✓ Configuración guardada correctamente.
              </p>
            )}
          </section>

          {/* Exportar datos y gestión de cuenta */}
          <section className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8">
            <h2 className="text-lg font-extrabold tracking-tight text-[#0A192F] sm:text-xl">
              Tus datos y gestión de cuenta
            </h2>
            <p className="mt-1 text-xs text-[#475569] sm:text-sm">
              Descarga una copia de seguridad de tu hogar en formato JSON o
              gestiona tu sesión actual.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadHomeBackupJson(homeState)}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0] px-4 py-2.5 text-xs font-bold text-[#0A192F] transition-colors hover:bg-[#ADD8E6]/40 sm:text-sm"
              >
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  className="h-4 w-4 text-[#0000CD]"
                  aria-hidden="true"
                >
                  <path
                    d="M10 3.5v9m0 0-3.2-3.2M10 12.5l3.2-3.2M4 15.5h12"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span>Exportar mis datos (.json)</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-[#FF2D20]/25 bg-white px-4 py-2.5 text-xs font-bold text-[#FF2D20] transition-colors hover:bg-[#FF2D20]/10 sm:text-sm"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path
                      d="M12.5 5.5v-1A1.5 1.5 0 0 0 11 3H5.5A1.5 1.5 0 0 0 4 4.5v11A1.5 1.5 0 0 0 5.5 17H11a1.5 1.5 0 0 0 1.5-1.5v-1M8.5 10h8m0 0-2.5-2.5M16.5 10 14 12.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>Cerrar sesión</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={exitGuestMode}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#0000CD] px-4 py-2.5 text-xs font-extrabold text-white transition-opacity hover:opacity-95 sm:text-sm"
                >
                  <span>Crear cuenta o iniciar sesión</span>
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
