"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Download,
  FileText,
  LogOut,
  Minus,
  Plus,
  Zap,
} from "lucide-react";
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
  formatPricePerKwh,
  formatWatts,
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

  const [activeTab, setActiveTab] = useState<HomeTabId>("resumen");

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

  const [period, setPeriod] = useState<PeriodMode>("mensual");
  const [bills, setBills] = useState<MonthlyBill[]>([]);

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
      {/* Cabecera serena + Subnavegación en 4 pestañas */}
      <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-2xl font-medium tracking-[-0.02em] text-[#14181F] sm:text-3xl">
              {homeLoading ? "Cargando tu hogar..." : homeState.profile.name}
            </h1>

            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#636A78]">
              {user?.email ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#15803D]" />
                  <span>{user.email}</span>
                </span>
              ) : isGuest ? (
                <span>Modo Invitado</span>
              ) : null}
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {formatPricePerKwh(homeState.profile.pricePerKwh)}
              </span>
            </div>
          </div>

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
            className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 self-start rounded-lg border border-[#14181F]/14 bg-white px-4 text-sm font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8] sm:self-auto"
          >
            <FileText
              className="h-4 w-4 text-[#636A78]"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <span>Descargar resumen familiar</span>
          </button>
        </div>

        {/* Aviso limpio en Modo Invitado */}
        {isGuest && !user && (
          <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#14181F]/10 bg-[#F7F6F2] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#4E5563]">
              Estás en <span className="font-medium text-[#14181F]">Modo Invitado</span>.
              Crea una cuenta gratuita para guardar tus electrodomésticos y
              facturas en la nube.
            </p>
            <button
              type="button"
              onClick={() =>
                openGuestPrompt(
                  "Crea una cuenta gratuita o entra con Google para guardar tu hogar, tus aparatos y tu historial de facturas."
                )
              }
              className="h-9 shrink-0 cursor-pointer rounded-lg bg-[#1D4ED8] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF]"
            >
              Crear cuenta gratis
            </button>
          </div>
        )}

        {syncError && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-[#CE2C24]/25 bg-[#CE2C24]/6 px-4 py-2.5 text-xs text-[#CE2C24]"
          >
            {syncError}
          </p>
        )}

        {/* Subnavegación en 4 pestañas */}
        <div
          role="tablist"
          aria-label="Secciones de Mi Hogar"
          className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#F0EEE8] p-1 lg:grid-cols-4"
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
                className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs transition-colors duration-150 sm:text-sm ${
                  isActive
                    ? "bg-white font-medium text-[#14181F] shadow-[var(--shadow-card)]"
                    : "font-normal text-[#4E5563] hover:text-[#14181F]"
                }`}
              >
                <span className="truncate">{tab.label}</span>
                {badgeCount !== null && (
                  <span className="font-mono text-xs tabular-nums text-[#636A78]">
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
          <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-medium tracking-[-0.015em] text-[#14181F]">
                    Resumen de consumo · {periodLabel}
                  </h2>
                  {summary.projectionBadge && (
                    <span className="rounded-md bg-[#F0EEE8] px-2 py-0.5 text-xs text-[#4E5563]">
                      {summary.projectionBadge}
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-[#4E5563]">
                  {summary.isProjection
                    ? `Llevas ${summary.elapsedDays} ${
                        summary.elapsedDays === 1 ? "día" : "días"
                      } de registro (acumulado hasta hoy: ${formatKwh(
                        summary.accumulatedKwh
                      )} · ${formatEuro(
                        summary.accumulatedCost
                      )}). Proyección estimada a ${summary.targetDays} días.`
                    : `Cálculo real basado en ${homeState.appliances.length} electrodomésticos activos a ${formatPricePerKwh(
                        homeState.profile.pricePerKwh
                      )}.`}
                </p>
              </div>

              {/* Selector Diario / Semanal / Mensual */}
              <div
                role="tablist"
                aria-label="Selector temporal de cálculo"
                className="inline-flex shrink-0 self-start rounded-xl bg-[#F0EEE8] p-1 sm:self-auto"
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
                      className={`min-h-[38px] cursor-pointer rounded-lg px-3.5 text-xs transition-colors duration-150 sm:text-sm ${
                        active
                          ? "bg-white font-medium text-[#14181F] shadow-[var(--shadow-card)]"
                          : "font-normal text-[#4E5563] hover:text-[#14181F]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 KPIs con ritmo equilibrado */}
            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Visor de gasto total */}
              <div className="flex flex-col justify-between rounded-xl bg-[#14181F] p-5 text-[#F7F6F2] lg:col-span-4">
                <div>
                  <span className="text-xs text-[#9CA3AF]">
                    {summary.isProjection ? "Gasto proyectado" : "Gasto total"} (
                    {period})
                  </span>
                  <p className="mt-2 font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#F7F6F2] sm:text-4xl">
                    {formatEuro(summary.totalCost)}
                  </p>
                </div>
                <div className="mt-4 space-y-1 border-t border-white/10 pt-3 font-mono text-xs tabular-nums text-[#9CA3AF]">
                  <p className="flex items-center justify-between gap-2">
                    <span>Stand-by incluido</span>
                    <span className="text-[#F59E0B]">
                      {formatEuro(summary.totalStandbyCost)}
                    </span>
                  </p>
                  {summary.isProjection && (
                    <p className="flex items-center justify-between gap-2">
                      <span>Acumulado ({summary.accumulatedDays} d)</span>
                      <span className="text-[#F7F6F2]">
                        {formatEuro(summary.accumulatedCost)}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {/* Consumo total kWh */}
              <div className="flex flex-col justify-between rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 lg:col-span-3">
                <div>
                  <span className="text-xs text-[#636A78]">
                    {summary.isProjection
                      ? "Consumo proyectado"
                      : "Consumo total"}
                  </span>
                  <p className="mt-2 font-mono text-3xl font-medium tracking-[-0.02em] tabular-nums text-[#14181F]">
                    {formatKwh(summary.totalKwh)}
                  </p>
                </div>
                <div className="mt-4 space-y-1 border-t border-[#14181F]/8 pt-3 font-mono text-xs tabular-nums text-[#4E5563]">
                  <p className="flex justify-between gap-2">
                    <span className="font-sans text-[#636A78]">Uso activo</span>
                    <span>{formatKwh(summary.totalActiveKwh)}</span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="font-sans text-[#636A78]">Stand-by</span>
                    <span className="text-[#B45309]">
                      {formatKwh(summary.totalStandbyKwh)}
                    </span>
                  </p>
                  <p className="flex justify-between gap-2">
                    <span className="font-sans text-[#636A78]">Media diaria</span>
                    <span>{formatKwh(summary.dailyAvgKwh)}</span>
                  </p>
                </div>
              </div>

              {/* Top 3 consumidores (sin badge rojo falso cuando está vacío) */}
              <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5 lg:col-span-5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-[#4E5563]">
                    Top 3 que más gastan
                  </span>
                  {summary.topConsumers.length > 0 && (
                    <span className="rounded-md bg-[#CE2C24]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CE2C24]">
                      Mayor impacto
                    </span>
                  )}
                </div>

                {summary.topConsumers.length > 0 ? (
                  <ul className="mt-4 space-y-3">
                    {summary.topConsumers.map((entry, idx) => (
                      <li key={entry.appliance.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="truncate font-medium text-[#14181F]">
                            <span className="mr-2 font-mono text-[#636A78]">
                              0{idx + 1}
                            </span>
                            {entry.appliance.name}
                            {entry.appliance.quantity > 1
                              ? ` ×${entry.appliance.quantity}`
                              : ""}
                          </span>
                          <span className="shrink-0 whitespace-nowrap font-mono tabular-nums text-[#4E5563]">
                            {formatEuro(entry.periodCost)} (
                            {Math.round(entry.sharePercent)} %)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E2D9]">
                          <div
                            className={`h-full rounded-full transition-[width] duration-300 ${
                              idx === 0 ? "bg-[#1D4ED8]" : "bg-[#9CA3AF]"
                            }`}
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
                    <p className="text-xs leading-relaxed text-[#4E5563]">
                      Añade tus primeros electrodomésticos desde el catálogo o
                      crea uno personalizado para identificar cuáles pesan más
                      en tu recibo.
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveTab("aparatos")}
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg bg-[#14181F] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#14181F]/90"
                    >
                      <span>Ir a Mis Aparatos</span>
                      <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>

          <HomeAnalyticsCharts
            periodSummary={summary}
            monthlySummary={monthlySummary}
          />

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
          className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-medium tracking-[-0.015em] text-[#14181F]">
                Mis electrodomésticos guardados{" "}
                <span className="font-mono text-base tabular-nums text-[#636A78]">
                  ({homeState.appliances.length})
                </span>
              </h2>
              <p className="mt-1 text-sm text-[#4E5563]">
                Ajusta unidades, horas diarias, días a la semana o stand-by; el
                resumen se recalcula al instante
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setCustomFormOpen((prev) => !prev)}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] sm:text-sm"
              >
                <Plus className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {customFormOpen ? "Cerrar formulario" : "Crear personalizado"}
                </span>
              </button>
              <Link
                href="/catalogo"
                className="inline-flex h-10 items-center rounded-lg border border-[#14181F]/14 bg-white px-4 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8] sm:text-sm"
              >
                Añadir del catálogo
              </Link>
            </div>
          </div>

          {/* Formulario personalizado */}
          {customFormOpen && (
            <form
              onSubmit={handleCreateCustom}
              className="mt-6 rounded-xl border border-[#14181F]/10 bg-[#F7F6F2] p-5"
            >
              <h3 className="text-sm font-medium text-[#14181F]">
                Nuevo electrodoméstico personalizado
              </h3>

              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <label
                    htmlFor="custom-name"
                    className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                  >
                    Nombre del aparato
                  </label>
                  <input
                    id="custom-name"
                    type="text"
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="Vinoteca, depuradora..."
                    className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 text-sm text-[#14181F] outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="custom-category"
                    className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                  >
                    Categoría
                  </label>
                  <select
                    id="custom-category"
                    value={customCategory}
                    onChange={(e) =>
                      setCustomCategory(e.target.value as ApplianceCategory)
                    }
                    className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 text-sm text-[#14181F] outline-none focus:border-[#1D4ED8]"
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
                    className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
                    className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="lg:col-span-3">
                  <span className="mb-1.5 block text-xs font-medium text-[#4E5563]">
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
                      className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                    />
                    <input
                      type="number"
                      min={0}
                      max={59}
                      value={customMinutes}
                      onChange={(e) => setCustomMinutes(e.target.value)}
                      aria-label="Minutos diarios"
                      placeholder="Min"
                      className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                    />
                  </div>
                </div>

                <div className="lg:col-span-3">
                  <label
                    htmlFor="custom-standby"
                    className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
                    className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                  />
                </div>

                <div className="lg:col-span-4">
                  <label
                    htmlFor="custom-days"
                    className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                  >
                    Días a la semana:{" "}
                    <span className="font-mono text-[#14181F]">
                      {customDaysPerWeek} d/sem
                    </span>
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
                    className="mt-2 w-full accent-[#1D4ED8]"
                  />
                </div>

                <div className="flex items-end justify-end gap-2 lg:col-span-5">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomFormOpen(false);
                      setCustomError(null);
                    }}
                    className="h-10 cursor-pointer rounded-lg border border-[#14181F]/14 bg-white px-4 text-xs font-medium text-[#4E5563] hover:bg-[#F0EEE8]"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="h-10 cursor-pointer rounded-lg bg-[#1D4ED8] px-5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF] sm:text-sm"
                  >
                    Guardar aparato
                  </button>
                </div>
              </div>

              {customError && (
                <p className="mt-3 text-xs font-medium text-[#CE2C24]">
                  {customError}
                </p>
              )}
            </form>
          )}

          {/* Listado de aparatos */}
          {homeState.appliances.length > 0 ? (
            <ul className="mt-6 space-y-4">
              {homeState.appliances.map((item) => {
                const { hours, minutes } = splitMinutes(item.dailyMinutes);
                const metrics = metricsById.get(item.id);

                return (
                  <li
                    key={item.id}
                    className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4 sm:p-5"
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
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F0EEE8] text-[#4E5563] ring-1 ring-[#14181F]/8">
                            <Zap className="h-5 w-5" strokeWidth={1.5} />
                          </div>
                        )}

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-medium text-[#14181F]">
                              {item.name}
                            </h3>
                            <span className="text-xs text-[#636A78]">
                              {item.categoryLabel}
                            </span>
                            {item.isCustom && (
                              <span className="rounded-md bg-[#F0EEE8] px-1.5 py-0.5 text-[11px] text-[#4E5563]">
                                Personalizado
                              </span>
                            )}
                            {(metrics?.sharePercent ?? 0) >= 30 && (
                              <span className="rounded-md bg-[#CE2C24]/10 px-1.5 py-0.5 text-[11px] font-medium text-[#CE2C24]">
                                Alto consumo
                              </span>
                            )}
                          </div>
                          <p className="mt-1 font-mono text-xs tabular-nums text-[#636A78]">
                            {formatWatts(item.watts)} ·{" "}
                            {formatMinutesLabel(item.dailyMinutes)} ·{" "}
                            {item.daysPerWeek} d/sem
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                        <div className="whitespace-nowrap text-left sm:text-right">
                          <span className="block font-mono text-base font-medium tabular-nums text-[#1D4ED8]">
                            {formatEuro(metrics?.periodCost ?? 0)}
                          </span>
                          <span className="block font-mono text-xs tabular-nums text-[#636A78]">
                            {formatKwh(metrics?.periodKwh ?? 0)} ({period})
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeAppliance(item.id)}
                          className="h-9 cursor-pointer rounded-lg border border-[#14181F]/12 bg-white px-3 text-xs font-medium text-[#4E5563] transition-colors duration-150 hover:border-[#CE2C24]/30 hover:text-[#CE2C24]"
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>

                    {/* Controles */}
                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#14181F]/8 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                      <div className="flex items-center justify-between rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-[#14181F]/8">
                        <span className="text-xs font-medium text-[#4E5563]">
                          Unidades
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                quantity: Math.max(1, prev.quantity - 1),
                              }))
                            }
                            aria-label={`Reducir unidades de ${item.name}`}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                          >
                            <Minus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                          <span className="min-w-6 text-center font-mono text-sm font-medium tabular-nums text-[#14181F]">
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
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg bg-[#F0EEE8] text-[#14181F] hover:bg-[#E5E2D9] sm:h-8 sm:w-8"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-[#14181F]/8">
                        <span className="text-xs font-medium text-[#4E5563]">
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
                            className="h-8 w-11 rounded-md border border-[#14181F]/12 bg-[#F7F6F2] text-center font-mono text-xs font-medium tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                          />
                          <span className="text-xs text-[#636A78]">h</span>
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
                            className="h-8 w-11 rounded-md border border-[#14181F]/12 bg-[#F7F6F2] text-center font-mono text-xs font-medium tabular-nums text-[#14181F] outline-none focus:border-[#1D4ED8]"
                          />
                          <span className="text-xs text-[#636A78]">min</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-[#14181F]/8 sm:flex-row sm:items-center sm:justify-between">
                        <span className="text-xs font-medium text-[#4E5563]">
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
                              className={`flex min-h-[36px] cursor-pointer items-center justify-center rounded-md font-mono text-xs transition-colors duration-150 sm:h-7 sm:min-h-0 sm:w-6 ${
                                item.daysPerWeek === day
                                  ? "bg-[#1D4ED8] font-medium text-white"
                                  : "bg-[#F0EEE8] text-[#4E5563] hover:text-[#14181F]"
                              }`}
                            >
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between rounded-lg bg-white px-3.5 py-2.5 ring-1 ring-[#14181F]/8">
                        <div>
                          <span className="block text-xs font-medium text-[#4E5563]">
                            Stand-by
                          </span>
                          <span className="block font-mono text-[11px] tabular-nums text-[#636A78]">
                            {formatWatts(item.standbyWatts)} en espera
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
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 ${
                            item.includeStandby
                              ? "bg-[#1D4ED8]"
                              : "bg-[#14181F]/20"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 rounded-full bg-white transition-transform duration-150 ${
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
            <div className="mt-6 rounded-xl border border-dashed border-[#14181F]/16 bg-[#F7F6F2] p-8 text-center sm:p-10">
              <h3 className="text-base font-medium text-[#14181F]">
                Todavía no tienes electrodomésticos guardados
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#4E5563] sm:text-sm">
                Añade aparatos desde el catálogo, guarda tu simulación o crea un
                dispositivo personalizado
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/catalogo"
                  className="inline-flex h-10 items-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF]"
                >
                  Explorar catálogo
                </Link>
                <Link
                  href="/primera-prueba"
                  className="inline-flex h-10 items-center rounded-lg border border-[#14181F]/14 bg-white px-4 text-sm font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8]"
                >
                  Ir al simulador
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
          <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="text-xl font-medium tracking-[-0.015em] text-[#14181F]">
              ¿Qué precio por kWh debo poner?
            </h2>
            <p className="mt-1 text-sm text-[#4E5563]">
              Puedes consultarlo en tu última factura dentro del apartado{" "}
              <span className="font-medium text-[#14181F]">
                Energía consumida
              </span>
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
                <span className="text-sm font-medium text-[#14181F]">
                  Tarifa fija (24 h igual)
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E5563]">
                  Pagas el mismo precio a cualquier hora. Introduce el importe
                  de tu contrato; en España suele situarse entre{" "}
                  <span className="font-mono font-medium text-[#14181F]">
                    0,12 € y 0,18 €/kWh
                  </span>
                  .
                </p>
              </div>

              <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
                <span className="text-sm font-medium text-[#14181F]">
                  Tarifa por tramos (PVPC o discriminación)
                </span>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4E5563]">
                  El precio varía entre horas valle, llano y punta. Usa un
                  precio medio aproximado (por ejemplo{" "}
                  <span className="font-mono font-medium text-[#14181F]">
                    0,15 €/kWh
                  </span>
                  ) para obtener estimaciones equilibradas.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="text-xl font-medium tracking-[-0.015em] text-[#14181F]">
              Datos de tu hogar y tarifa
            </h2>
            <p className="mt-1 text-sm text-[#4E5563]">
              Estos valores se aplican en todos los cálculos del catálogo y tu
              panel de consumo
            </p>

            <form
              onSubmit={handleSaveProfile}
              className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
            >
              <div className="md:col-span-3">
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                >
                  Nombre del hogar
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Casa de Laura"
                  className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-[#F7F6F2] px-3.5 text-sm text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div className="md:col-span-3">
                <span className="mb-1.5 block text-xs font-medium text-[#4E5563]">
                  Tipo de espacio
                </span>
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F0EEE8] p-1">
                  <button
                    type="button"
                    onClick={() => setSpaceTypeInput("vivienda")}
                    className={`h-9 cursor-pointer rounded-lg px-2 text-xs transition-colors duration-150 ${
                      spaceTypeInput === "vivienda"
                        ? "bg-white font-medium text-[#14181F] shadow-[var(--shadow-card)]"
                        : "text-[#4E5563] hover:text-[#14181F]"
                    }`}
                  >
                    Vivienda
                  </button>
                  <button
                    type="button"
                    onClick={() => setSpaceTypeInput("oficina")}
                    className={`h-9 cursor-pointer rounded-lg px-2 text-xs transition-colors duration-150 ${
                      spaceTypeInput === "oficina"
                        ? "bg-white font-medium text-[#14181F] shadow-[var(--shadow-card)]"
                        : "text-[#4E5563] hover:text-[#14181F]"
                    }`}
                  >
                    Oficina
                  </button>
                </div>
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="profile-price"
                  className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
                  className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-[#F7F6F2] px-3.5 font-mono text-sm font-medium tabular-nums text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="profile-start-date"
                  className="mb-1.5 block text-xs font-medium text-[#4E5563]"
                >
                  Inicio registro
                </label>
                <input
                  id="profile-start-date"
                  type="date"
                  value={startDateInput}
                  onChange={(e) => setStartDateInput(e.target.value)}
                  className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-[#F7F6F2] px-3 font-mono text-xs text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:bg-white"
                />
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="h-11 w-full cursor-pointer rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98]"
                >
                  Guardar cambios
                </button>
              </div>
            </form>

            {profileSavedToast && (
              <p
                role="status"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]"
              >
                <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Configuración guardada</span>
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
            <h2 className="text-lg font-medium text-[#14181F]">
              Tus datos y cuenta
            </h2>
            <p className="mt-1 text-sm text-[#4E5563]">
              Descarga una copia de seguridad en JSON o gestiona tu sesión
              actual
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => downloadHomeBackupJson(homeState)}
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#14181F]/14 bg-white px-4 text-sm font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8]"
              >
                <Download
                  className="h-4 w-4 text-[#636A78]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Exportar datos (.json)</span>
              </button>

              {user ? (
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#CE2C24]/25 bg-white px-4 text-sm font-medium text-[#CE2C24] transition-colors duration-150 hover:bg-[#CE2C24]/6"
                >
                  <LogOut className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={exitGuestMode}
                  className="inline-flex h-10 cursor-pointer items-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF]"
                >
                  Crear cuenta o iniciar sesión
                </button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
