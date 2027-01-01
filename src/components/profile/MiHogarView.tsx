"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  Download,
  FileText,
  KeyRound,
  LogOut,
  Minus,
  Plus,
  Trash2,
  Zap,
} from "lucide-react";
import { AppliancePhoto } from "@/components/AppliancePhoto";
import { PixelBoltGlyph } from "@/components/BrandMark";
import {
  AnimatedHeight,
  AnimatedNumber,
  TactileSwitch,
} from "@/components/motion/MotionPrimitives";
import { CustomSelect } from "@/components/ui/CustomSelect";
import { InteriorHeaderBand } from "@/components/ui/InteriorHeaderBand";
import { SparkTrigger } from "@/components/ui/SparkEffect";
import { BillsHistorySection } from "@/components/profile/BillsHistorySection";
import { DustPaperTabs } from "@/components/profile/DustPaperTabs";
import { HomeAnalyticsCharts } from "@/components/profile/HomeAnalyticsCharts";
import { WhatIfSimulator } from "@/components/profile/WhatIfSimulator";
import { formatFirebaseAuthError, useAuth } from "@/context/AuthContext";
import {
  APPLIANCE_CATEGORIES,
  getApplianceById,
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
  DIRECTIONAL_TAB_VARIANTS,
  EASE_OUT_QUINT,
  REDUCED_TAB_VARIANTS,
  SPRING_SNAPPY,
} from "@/lib/motion";
import {
  createCustomSavedAppliance,
  downloadHomeBackupJson,
  type HomeState,
} from "@/lib/storage";

type HomeTabId = "resumen" | "aparatos" | "facturas" | "perfil";

const HOME_TABS: ReadonlyArray<{
  id: HomeTabId;
  shortLabel: string;
  label: string;
}> = [
  { id: "resumen", shortLabel: "Resumen", label: "Resumen y Simulador" },
  { id: "aparatos", shortLabel: "Aparatos", label: "Mis Aparatos" },
  { id: "facturas", shortLabel: "Facturas", label: "Facturas Luz y Agua" },
  { id: "perfil", shortLabel: "Tarifa", label: "Perfil y Tarifa" },
];

const TAB_INDEX: Record<HomeTabId, number> = {
  resumen: 0,
  aparatos: 1,
  facturas: 2,
  perfil: 3,
};

const PERIOD_TABS: ReadonlyArray<{ id: PeriodMode; label: string }> = [
  { id: "diario", label: "Diario" },
  { id: "semanal", label: "Semanal" },
  { id: "mensual", label: "Mensual" },
];

export function MiHogarView() {
  const prefersReducedMotion = useReducedMotion();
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
    hasPasswordProvider,
    changePassword,
    deleteAccount,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<HomeTabId>("resumen");
  const [tabDirection, setTabDirection] = useState<number>(0);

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

  // Cambio de contraseña en Mi Hogar
  const [passwordPanelOpen, setPasswordPanelOpen] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [pwdSubmitting, setPwdSubmitting] = useState(false);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSuccess, setPwdSuccess] = useState<string | null>(null);

  // Eliminación definitiva de cuenta en Mi Hogar
  const [deletePanelOpen, setDeletePanelOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deletePwd, setDeletePwd] = useState("");
  const [deleteSubmitting, setDeleteSubmitting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  function selectTab(nextTab: HomeTabId) {
    if (nextTab === activeTab) return;
    setTabDirection(TAB_INDEX[nextTab] > TAB_INDEX[activeTab] ? 1 : -1);
    setActiveTab(nextTab);
  }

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

  async function handleChangePasswordSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPwdError(null);
    setPwdSuccess(null);

    if (!currentPwd) {
      setPwdError("Introduce tu contraseña actual.");
      return;
    }
    if (newPwd.length < 6) {
      setPwdError("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    if (newPwd !== confirmPwd) {
      setPwdError("La confirmación no coincide con la nueva contraseña.");
      return;
    }

    setPwdSubmitting(true);
    try {
      await changePassword(currentPwd, newPwd);
      setPwdSuccess("Contraseña actualizada correctamente.");
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
    } catch (error) {
      const details = formatFirebaseAuthError(error);
      setPwdError(details.message);
    } finally {
      setPwdSubmitting(false);
    }
  }

  async function handleDeleteAccountSubmit(event: React.FormEvent) {
    event.preventDefault();
    setDeleteError(null);

    if (deleteConfirmText.trim().toUpperCase() !== "ELIMINAR") {
      setDeleteError("Escribe ELIMINAR para confirmar el borrado definitivo.");
      return;
    }
    if (hasPasswordProvider && !deletePwd) {
      setDeleteError("Introduce tu contraseña actual para verificar tu cuenta.");
      return;
    }

    setDeleteSubmitting(true);
    try {
      await deleteAccount(hasPasswordProvider ? deletePwd : undefined);
    } catch (error) {
      const details = formatFirebaseAuthError(error);
      setDeleteError(details.message);
      setDeleteSubmitting(false);
    }
  }

  const periodLabel =
    period === "diario"
      ? "Diario (1 día)"
      : period === "semanal"
        ? "Semanal (7 días)"
        : "Mensual (30 días)";

  return (
    <div className="min-h-screen bg-[#050E1C] text-[#F7F3E8]">
      {/* Banda azul marino de cabecera con difuminado/dither estilo Inicio hacia el panel más oscuro */}
      <InteriorHeaderBand
        surface="deep"
        eyebrow="Mi Hogar · mes de 30 días"
        title={homeLoading ? "Cargando tu hogar…" : homeState.profile.name}
        subtitle={
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#B8CEE6]">
            {user?.email ? (
              <span className="font-medium text-[#F7F3E8]">{user.email}</span>
            ) : isGuest ? (
              <span className="font-medium text-[#F7F3E8]">Modo Invitado</span>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold tabular-nums text-[#F6D54A]">
              {formatPricePerKwh(homeState.profile.pricePerKwh)}
            </span>
          </div>
        }
        action={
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
            className="press-tactile inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#7DD3FC]/28 bg-[#0B192E] px-4 text-sm font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/55 hover:bg-[#13294B]"
          >
            <FileText
              className="h-4 w-4 text-[#4ADE80]"
              strokeWidth={1.7}
              aria-hidden="true"
            />
            <span>Descargar resumen familiar</span>
          </button>
        }
        bottomSlot={
          <DustPaperTabs
            activeTab={activeTab}
            onSelect={selectTab}
            ariaLabel="Secciones de Mi Hogar"
            tabs={HOME_TABS.map((tab) => ({
              ...tab,
              badgeCount:
                tab.id === "aparatos"
                  ? homeState.appliances.length
                  : tab.id === "facturas"
                    ? bills.length
                    : null,
            }))}
          />
        }
      />

      <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20 pt-4 sm:px-6 lg:px-8">
        {/* Aviso limpio en Modo Invitado */}
        {isGuest && !user && (
          <div className="flex flex-col gap-3 rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#C5D8EC]">
              Estás en{" "}
              <span className="font-semibold text-[#F7F3E8]">Modo Invitado</span>.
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
              className="press-tactile h-10 shrink-0 cursor-pointer rounded-[10px] bg-[#0D7D67] px-5 text-xs font-semibold text-white hover:bg-[#0B6E5B]"
            >
              Crear cuenta gratis
            </button>
          </div>
        )}

        {syncError && (
          <p
            role="alert"
            className="rounded-[10px] border border-[#FF6B5B]/35 bg-[#C93B2B]/18 px-4 py-2.5 text-xs text-[#FCA5A5]"
          >
            {syncError}
          </p>
        )}

      {/* Contenido de pestañas con transición direccional */}
      <AnimatePresence mode="wait" initial={false} custom={tabDirection}>
        {activeTab === "resumen" && (
          <motion.div
            key="tab-resumen"
            custom={tabDirection}
            variants={
              prefersReducedMotion
                ? REDUCED_TAB_VARIANTS
                : DIRECTIONAL_TAB_VARIANTS
            }
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            <section className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 shadow-[0_10px_24px_-12px_rgba(2,8,22,0.75)] sm:p-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]">
                    <PixelBoltGlyph
                      className="h-4 w-3.5 shrink-0"
                      fill="#F6D54A"
                      outline="#050E1C"
                    />
                    <span>Resumen de consumo · {periodLabel}</span>
                  </h2>
                  <p className="mt-1.5 text-sm text-[#B8CEE6]">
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

                {/* Selector Diario / Semanal / Mensual con layoutId */}
                <LayoutGroup id="mi-hogar-period-tabs">
                  <div
                    role="tablist"
                    aria-label="Selector temporal de cálculo"
                    className="inline-flex shrink-0 self-start rounded-[12px] border border-[#7DD3FC]/20 bg-[#071324] p-1 sm:self-auto"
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
                          className={`relative min-h-[38px] cursor-pointer rounded-[8px] px-3.5 text-xs transition-colors duration-150 sm:text-sm ${
                            active
                              ? "font-semibold text-[#0E1C16]"
                              : "font-medium text-[#B8CEE6] hover:text-[#F7F3E8]"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="mi-hogar-period-pill"
                              transition={SPRING_SNAPPY}
                              style={{ borderRadius: 8 }}
                              className="absolute inset-0 bg-[#F7F3E8]"
                              aria-hidden="true"
                            />
                          )}
                          <span className="relative z-10">{tab.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              {/* Recibo único crema con líneas punteadas + Top 3 integrado sin cajas anidadas */}
              <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="receipt-card-cream rounded-[14px] p-5 sm:p-6 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#3F5249]">
                      {summary.isProjection
                        ? "Gasto estimado total"
                        : "Gasto total"}{" "}
                      ({period})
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
                  <p className="mt-2 font-mono text-3xl font-bold tracking-[-0.03em] tabular-nums text-[#0E1C16] sm:text-4xl">
                    <AnimatedNumber
                      value={summary.totalCost}
                      formatter={formatEuro}
                    />
                  </p>

                  <dl className="mt-4 divide-y divide-dotted divide-[#14213D]/30 border-t-2 border-dashed border-[#14213D]/25 text-xs sm:text-sm">
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[#3F5249]">
                        Consumo {period}
                      </dt>
                      <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-bold tabular-nums text-[#0E1C16] sm:text-base">
                        <AnimatedNumber
                          value={summary.totalKwh}
                          formatter={formatKwh}
                        />
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[#3F5249]">Uso activo</dt>
                      <dd className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[#0E1C16]">
                        {formatKwh(summary.totalActiveKwh)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[#3F5249]">Stand-by {period}</dt>
                      <dd className="shrink-0 whitespace-nowrap font-mono font-bold tabular-nums text-[#9A5B04]">
                        {formatEuro(summary.totalStandbyCost)} ·{" "}
                        {formatKwh(summary.totalStandbyKwh)}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[#3F5249]">Aparatos guardados</dt>
                      <dd className="shrink-0 whitespace-nowrap font-mono font-semibold tabular-nums text-[#0E1C16]">
                        {homeState.appliances.length}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 py-2.5">
                      <dt className="text-[#3F5249]">Media diaria</dt>
                      <dd className="shrink-0 whitespace-nowrap font-mono font-medium tabular-nums text-[#3F5249]">
                        {formatKwh(summary.dailyAvgKwh)} / día
                      </dd>
                    </div>
                    {summary.isProjection && (
                      <div className="flex items-baseline justify-between gap-3 pt-2.5">
                        <dt className="text-[#3F5249]">
                          Acumulado ({summary.accumulatedDays} d)
                        </dt>
                        <dd className="shrink-0 whitespace-nowrap font-mono font-bold tabular-nums text-[#0B6E5B]">
                          {formatEuro(summary.accumulatedCost)}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>

                {/* Top 3 consumidores integrado directamente sin caja anidada ni pastilla decorativa */}
                <div className="flex flex-col justify-between border-t border-dashed border-[#7DD3FC]/20 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.04em] text-[#B8CEE6]">
                      Top 3 que más gastan
                    </h3>

                    {summary.topConsumers.length > 0 ? (
                      <ul className="mt-4 divide-y divide-dotted divide-[#7DD3FC]/20">
                        {summary.topConsumers.map((entry, idx) => (
                          <li
                            key={entry.appliance.id}
                            className="space-y-1.5 py-3 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span
                                className={`truncate ${
                                  idx === 0
                                    ? "text-sm font-bold text-[#F7F3E8]"
                                    : "font-semibold text-[#E2EEF9]"
                                }`}
                              >
                                <span className="mr-2 font-mono text-[#9AB5D4]">
                                  {idx + 1}.
                                </span>
                                {entry.appliance.name}
                                {entry.appliance.quantity > 1
                                  ? ` ×${entry.appliance.quantity}`
                                  : ""}
                              </span>
                              <span
                                className={`shrink-0 whitespace-nowrap font-mono tabular-nums ${
                                  idx === 0
                                    ? "text-sm font-bold text-[#4ADE80]"
                                    : "text-[#C5D8EC]"
                                }`}
                              >
                                {formatEuro(entry.periodCost)} (
                                {Math.round(entry.sharePercent)} %)
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#172B4A]">
                              <motion.div
                                initial={false}
                                animate={{
                                  width: `${Math.max(5, Math.round(entry.sharePercent))}%`,
                                }}
                                transition={{
                                  duration: 0.32,
                                  ease: EASE_OUT_QUINT,
                                }}
                                className={`h-full rounded-full ${
                                  idx === 0 ? "bg-[#4ADE80]" : "bg-[#60A5FA]/70"
                                }`}
                              />
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="mt-4 space-y-3.5">
                        <p className="text-xs leading-relaxed text-[#B8CEE6]">
                          Añade tus primeros electrodomésticos desde el catálogo
                          o crea uno personalizado para identificar cuáles pesan
                          más en tu recibo.
                        </p>
                        <button
                          type="button"
                          onClick={() => selectTab("aparatos")}
                          className="press-tactile inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#0D7D67] px-4 text-xs font-semibold text-white hover:bg-[#0B6E5B]"
                        >
                          <span>Ir a Mis Aparatos</span>
                          <ArrowRight
                            className="h-3.5 w-3.5"
                            strokeWidth={1.75}
                          />
                        </button>
                      </div>
                    )}
                  </div>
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
          </motion.div>
        )}

        {/* PESTAÑA 2: MIS APARATOS */}
        {activeTab === "aparatos" && (
          <motion.section
            key="tab-aparatos"
            custom={tabDirection}
            variants={
              prefersReducedMotion
                ? REDUCED_TAB_VARIANTS
                : DIRECTIONAL_TAB_VARIANTS
            }
            initial="initial"
            animate="animate"
            exit="exit"
            id="mis-aparatos"
            className="space-y-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]">
                  <PixelBoltGlyph
                    className="h-4 w-3.5 shrink-0"
                    fill="#F6D54A"
                    outline="#050E1C"
                  />
                  <span>
                    Mis electrodomésticos guardados{" "}
                    <span className="font-mono text-base tabular-nums text-[#9AB5D4]">
                      ({homeState.appliances.length})
                    </span>
                  </span>
                </h2>
                <p className="mt-1 text-sm text-[#B8CEE6]">
                  Ajusta unidades, horas diarias, días a la semana o stand-by;
                  el resumen se recalcula al instante.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <SparkTrigger>
                  <button
                    type="button"
                    onClick={() => setCustomFormOpen((prev) => !prev)}
                    className="press-tactile inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#0D7D67] px-5 text-xs font-semibold text-white hover:bg-[#0B6E5B] sm:text-sm"
                  >
                    <Plus
                      className={`h-4 w-4 transition-transform duration-200 ${
                        customFormOpen ? "rotate-45" : "rotate-0"
                      }`}
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span>
                      {customFormOpen
                        ? "Cerrar formulario"
                        : "Crear personalizado"}
                    </span>
                  </button>
                </SparkTrigger>
                <Link
                  href="/catalogo"
                  className="press-tactile inline-flex h-10 items-center rounded-[10px] border border-[#7DD3FC]/24 bg-[#0B192E] px-4 text-xs font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:text-sm"
                >
                  Añadir del catálogo
                </Link>
              </div>
            </div>

            {/* Formulario personalizado con AnimatedHeight */}
            <AnimatedHeight isOpen={customFormOpen}>
              <form
                onSubmit={handleCreateCustom}
                className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-5 sm:p-6"
              >
                <h3 className="font-display text-sm font-semibold text-[#F7F3E8]">
                  Nuevo electrodoméstico personalizado
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="custom-name"
                      className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                    >
                      Nombre del aparato
                    </label>
                    <input
                      id="custom-name"
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Vinoteca, depuradora…"
                      className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 text-sm text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none focus:border-[#4ADE80]"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label
                      htmlFor="custom-category"
                      className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                    >
                      Categoría
                    </label>
                    <CustomSelect
                      id="custom-category"
                      ariaLabel="Categoría del aparato personalizado"
                      size="sm"
                      tone="dark"
                      value={customCategory}
                      onChange={(next) => setCustomCategory(next)}
                      options={APPLIANCE_CATEGORIES.map((category) => ({
                        value: category.id,
                        label: category.label,
                      }))}
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <label
                      htmlFor="custom-watts"
                      className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
                      className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <span className="mb-1.5 block text-xs font-medium text-[#B8CEE6]">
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
                        className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                      />
                      <input
                        type="number"
                        min={0}
                        max={59}
                        value={customMinutes}
                        onChange={(e) => setCustomMinutes(e.target.value)}
                        aria-label="Minutos diarios"
                        placeholder="Min"
                        className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                      />
                    </div>
                  </div>

                  <div className="lg:col-span-3">
                    <label
                      htmlFor="custom-standby"
                      className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
                      className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                    />
                  </div>

                  <div className="lg:col-span-4">
                    <label
                      htmlFor="custom-days"
                      className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                    >
                      Días a la semana:{" "}
                      <span className="font-mono font-semibold text-[#F6D54A]">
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
                      className="watt-range-dark mt-2.5 w-full"
                    />
                  </div>

                  <div className="flex items-end justify-end gap-2 lg:col-span-5">
                    <button
                      type="button"
                      onClick={() => {
                        setCustomFormOpen(false);
                        setCustomError(null);
                      }}
                      className="h-10 cursor-pointer rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-4 text-xs font-semibold text-[#C5D8EC] hover:bg-[#13294B]"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="press-tactile h-10 cursor-pointer rounded-[10px] bg-[#0D7D67] px-5 text-xs font-semibold text-white hover:bg-[#0B6E5B] sm:text-sm"
                    >
                      Guardar aparato
                    </button>
                  </div>
                </div>

                {customError && (
                  <p className="mt-3 text-xs font-medium text-[#FCA5A5]">
                    {customError}
                  </p>
                )}
              </form>
            </AnimatedHeight>

            {/* Listado limpio de aparatos */}
            {homeState.appliances.length > 0 ? (
              <ul className="space-y-4">
                {homeState.appliances.map((item) => {
                  const { hours, minutes } = splitMinutes(item.dailyMinutes);
                  const metrics = metricsById.get(item.id);
                  const catalogMatch = item.catalogId
                    ? getApplianceById(item.catalogId)
                    : undefined;

                  return (
                    <li
                      key={item.id}
                      className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-4 shadow-[0_8px_22px_-12px_rgba(2,8,22,0.72)] sm:p-5"
                    >
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-center gap-3.5">
                          {item.catalogId ? (
                            <AppliancePhoto
                              id={item.catalogId}
                              imageUrl={
                                catalogMatch?.imageUrl ?? item.imageUrl ?? ""
                              }
                              alt={
                                catalogMatch?.imageAlt ??
                                item.imageAlt ??
                                item.name
                              }
                              variant="preview"
                              className="shrink-0"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[10px] border border-[#7DD3FC]/20 bg-[#071324] text-[#F6D54A]">
                              <Zap className="h-5 w-5" strokeWidth={1.7} />
                            </div>
                          )}

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="font-display text-base font-semibold text-[#F7F3E8]">
                                {item.name}
                              </h3>
                              <span className="text-xs text-[#9AB5D4]">
                                {item.categoryLabel}
                              </span>
                              {item.isCustom && (
                                <span className="rounded-[6px] border border-[#7DD3FC]/20 bg-[#071324] px-2 py-0.5 text-[11px] font-medium text-[#C5D8EC]">
                                  Personalizado
                                </span>
                              )}
                              {(metrics?.sharePercent ?? 0) >= 30 && (
                                <span className="rounded-[6px] border border-[#FF6B5B]/35 bg-[#C93B2B]/25 px-2 py-0.5 text-[11px] font-semibold text-[#FCA5A5]">
                                  Alto consumo
                                </span>
                              )}
                            </div>
                            <p className="mt-1 font-mono text-xs tabular-nums text-[#9AB5D4]">
                              {formatWatts(item.watts)} ·{" "}
                              {formatMinutesLabel(item.dailyMinutes)} ·{" "}
                              {item.daysPerWeek} d/sem
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                          <div className="whitespace-nowrap text-left sm:text-right">
                            <span className="block font-mono text-base font-semibold tabular-nums text-[#4ADE80]">
                              {formatEuro(metrics?.periodCost ?? 0)}
                            </span>
                            <span className="block font-mono text-xs tabular-nums text-[#9AB5D4]">
                              {formatKwh(metrics?.periodKwh ?? 0)} ({period})
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeAppliance(item.id)}
                            className="press-tactile h-9 cursor-pointer rounded-[10px] border border-[#7DD3FC]/20 bg-[#071324] px-3 text-xs font-semibold text-[#C5D8EC] hover:border-[#FF6B5B]/50 hover:bg-[#C93B2B]/20 hover:text-[#FCA5A5]"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>

                      {/* Controles sin cajas doblemente anidadas */}
                      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-[#7DD3FC]/14 pt-4 sm:grid-cols-2 lg:grid-cols-4 lg:divide-x lg:divide-[#7DD3FC]/14">
                        <div className="flex items-center justify-between lg:pr-3">
                          <span className="text-xs font-semibold text-[#B8CEE6]">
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
                              className="press-tactile flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-[#7DD3FC]/22 bg-[#071324] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                            <span className="min-w-6 text-center font-mono text-sm font-semibold tabular-nums text-[#F7F3E8]">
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
                              className="press-tactile flex h-9 w-9 cursor-pointer items-center justify-center rounded-[8px] border border-[#7DD3FC]/22 bg-[#071324] text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B] sm:h-8 sm:w-8"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 lg:px-3">
                          <span className="text-xs font-semibold text-[#B8CEE6]">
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
                              className="h-8 w-11 rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] text-center font-mono text-xs font-semibold tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80] focus:bg-[#0D1E38]"
                            />
                            <span className="text-xs text-[#9AB5D4]">h</span>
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
                              className="h-8 w-11 rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] text-center font-mono text-xs font-semibold tabular-nums text-[#F7F3E8] outline-none focus:border-[#4ADE80] focus:bg-[#0D1E38]"
                            />
                            <span className="text-xs text-[#9AB5D4]">min</span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between lg:px-3">
                          <span className="text-xs font-semibold text-[#B8CEE6]">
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
                                className={`flex min-h-[36px] cursor-pointer items-center justify-center rounded-[8px] font-mono text-xs transition-colors duration-150 sm:h-7 sm:min-h-0 sm:w-6 ${
                                  item.daysPerWeek === day
                                    ? "bg-[#0D7D67] font-semibold text-white"
                                    : "border border-[#7DD3FC]/18 bg-[#071324] text-[#B8CEE6] hover:text-[#F7F3E8]"
                                }`}
                              >
                                {day}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between lg:pl-3">
                          <div>
                            <span className="block text-xs font-semibold text-[#B8CEE6]">
                              Stand-by
                            </span>
                            <span className="block font-mono text-[11px] tabular-nums text-[#9AB5D4]">
                              {formatWatts(item.standbyWatts)} en espera
                            </span>
                          </div>
                          <TactileSwitch
                            checked={item.includeStandby}
                            onChange={() =>
                              updateAppliance(item.id, (prev) => ({
                                ...prev,
                                includeStandby: !prev.includeStandby,
                              }))
                            }
                            ariaLabel={`Activar o desactivar stand-by de ${item.name}`}
                            tone="meter"
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="flex flex-col items-center rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-8 text-center sm:p-10">
                <PixelBoltGlyph
                  className="mb-2.5 h-6 w-5"
                  fill="#F6D54A"
                  outline="#050E1C"
                />
                <h3 className="font-display text-base font-semibold text-[#F7F3E8]">
                  Todavía no tienes electrodomésticos guardados
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#B8CEE6] sm:text-sm">
                  Añade aparatos desde el catálogo, guarda tu simulación o crea
                  un dispositivo personalizado.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    href="/catalogo"
                    className="press-tactile inline-flex h-11 items-center rounded-[10px] bg-[#0D7D67] px-6 text-sm font-semibold text-white hover:bg-[#0B6E5B]"
                  >
                    Explorar catálogo
                  </Link>
                  <Link
                    href="/primera-prueba"
                    className="press-tactile inline-flex h-11 items-center rounded-[10px] border border-[#7DD3FC]/24 bg-[#071324] px-5 text-sm font-semibold text-[#F7F3E8] hover:bg-[#13294B]"
                  >
                    Ir al simulador
                  </Link>
                </div>
              </div>
            )}
          </motion.section>
        )}

        {/* PESTAÑA 3: FACTURAS LUZ Y AGUA */}
        {activeTab === "facturas" && (
          <motion.div
            key="tab-facturas"
            custom={tabDirection}
            variants={
              prefersReducedMotion
                ? REDUCED_TAB_VARIANTS
                : DIRECTIONAL_TAB_VARIANTS
            }
            initial="initial"
            animate="animate"
            exit="exit"
          >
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
          </motion.div>
        )}

        {/* PESTAÑA 4: PERFIL Y TARIFA */}
        {activeTab === "perfil" && (
          <motion.div
            key="tab-perfil"
            custom={tabDirection}
            variants={
              prefersReducedMotion
                ? REDUCED_TAB_VARIANTS
                : DIRECTIONAL_TAB_VARIANTS
            }
            initial="initial"
            animate="animate"
            exit="exit"
            className="space-y-6"
          >
            <section className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 sm:p-8">
              <h2 className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]">
                <PixelBoltGlyph
                  className="h-4 w-3.5 shrink-0"
                  fill="#F6D54A"
                  outline="#050E1C"
                />
                <span>¿Qué precio por kWh debo poner?</span>
              </h2>
              <p className="mt-1 text-sm text-[#B8CEE6]">
                Puedes consultarlo en tu última factura dentro del apartado{" "}
                <span className="font-semibold text-[#F7F3E8]">
                  Energía consumida
                </span>
                .
              </p>

              <div className="mt-5 grid grid-cols-1 gap-5 border-t border-[#7DD3FC]/16 pt-5 md:grid-cols-2 md:divide-x md:divide-[#7DD3FC]/16">
                <div className="md:pr-5">
                  <span className="font-display text-sm font-semibold text-[#F7F3E8]">
                    Tarifa fija (24 h igual)
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8CEE6]">
                    Pagas el mismo precio a cualquier hora. Introduce el importe
                    de tu contrato; en España suele situarse entre{" "}
                    <span className="font-mono font-semibold text-[#F6D54A]">
                      0,12 € y 0,18 €/kWh
                    </span>
                    .
                  </p>
                </div>

                <div className="md:pl-5">
                  <span className="font-display text-sm font-semibold text-[#F7F3E8]">
                    Tarifa por tramos (PVPC o discriminación)
                  </span>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#B8CEE6]">
                    El precio varía entre horas valle, llano y punta. Usa un
                    precio medio aproximado (por ejemplo{" "}
                    <span className="font-mono font-semibold text-[#F6D54A]">
                      0,15 €/kWh
                    </span>
                    ) para obtener estimaciones equilibradas.
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 sm:p-8">
              <h2 className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]">
                <PixelBoltGlyph
                  className="h-4 w-3.5 shrink-0"
                  fill="#F6D54A"
                  outline="#050E1C"
                />
                <span>Datos de tu hogar y tarifa</span>
              </h2>
              <p className="mt-1 text-sm text-[#B8CEE6]">
                Estos valores se aplican en todos los cálculos del catálogo y tu
                panel de consumo.
              </p>

              <form
                onSubmit={handleSaveProfile}
                className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12 md:items-end"
              >
                <div className="md:col-span-3">
                  <label
                    htmlFor="profile-name"
                    className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                  >
                    Nombre del hogar
                  </label>
                  <input
                    id="profile-name"
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Casa de Laura"
                    className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3.5 text-sm text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38]"
                  />
                </div>

                <div className="md:col-span-3">
                  <span className="mb-1.5 block text-xs font-medium text-[#B8CEE6]">
                    Tipo de espacio
                  </span>
                  <LayoutGroup id="mi-hogar-space-tabs">
                    <div className="grid grid-cols-2 gap-1 rounded-[10px] border border-[#7DD3FC]/20 bg-[#071324] p-1">
                      {(
                        [
                          { id: "vivienda", label: "Vivienda" },
                          { id: "oficina", label: "Oficina" },
                        ] as const
                      ).map((opt) => {
                        const active = spaceTypeInput === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setSpaceTypeInput(opt.id)}
                            className={`relative h-9 cursor-pointer rounded-[8px] px-2 text-xs transition-colors duration-150 ${
                              active
                                ? "font-semibold text-[#0E1C16]"
                                : "font-medium text-[#B8CEE6] hover:text-[#F7F3E8]"
                            }`}
                          >
                            {active && (
                              <motion.span
                                layoutId="mi-hogar-space-pill"
                                transition={SPRING_SNAPPY}
                                style={{ borderRadius: 8 }}
                                className="absolute inset-0 bg-[#F7F3E8]"
                                aria-hidden="true"
                              />
                            )}
                            <span className="relative z-10">{opt.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </LayoutGroup>
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="profile-price"
                    className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
                    className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3.5 font-mono text-sm font-semibold tabular-nums text-[#F6D54A] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="profile-start-date"
                    className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                  >
                    Inicio registro
                  </label>
                  <input
                    id="profile-start-date"
                    type="date"
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-xs text-[#F7F3E8] outline-none transition-colors duration-150 [color-scheme:dark] focus:border-[#4ADE80] focus:bg-[#0D1E38]"
                  />
                </div>

                <div className="md:col-span-2">
                  <SparkTrigger className="w-full">
                    <button
                      type="submit"
                      className="press-tactile h-11 w-full cursor-pointer rounded-[10px] bg-[#0D7D67] px-4 text-sm font-semibold text-white hover:bg-[#0B6E5B]"
                    >
                      Guardar cambios
                    </button>
                  </SparkTrigger>
                </div>
              </form>

              <AnimatePresence>
                {profileSavedToast && (
                  <motion.p
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    role="status"
                    className="mt-4 inline-flex items-center gap-1.5 rounded-[10px] border border-[#4ADE80]/30 bg-[#0D7D67]/25 px-3 py-1.5 text-xs font-semibold text-[#6EE7B7]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                    <span>Configuración guardada</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </section>

            <section className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 sm:p-8">
              <h2 className="font-display inline-flex items-center gap-2 text-lg font-semibold text-[#F7F3E8]">
                <PixelBoltGlyph
                  className="h-4 w-3.5 shrink-0"
                  fill="#F6D54A"
                  outline="#050E1C"
                />
                <span>Tus datos y cuenta</span>
              </h2>
              <p className="mt-1 text-sm text-[#B8CEE6]">
                Descarga una copia de seguridad en JSON, actualiza tu contraseña
                o gestiona tu cuenta.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => downloadHomeBackupJson(homeState)}
                  className="press-tactile inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#7DD3FC]/24 bg-[#071324] px-4 text-sm font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B]"
                >
                  <Download
                    className="h-4 w-4 text-[#4ADE80]"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Exportar datos (.json)</span>
                </button>

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setPasswordPanelOpen((prev) => !prev);
                      setPwdError(null);
                      setPwdSuccess(null);
                    }}
                    className="press-tactile inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#7DD3FC]/24 bg-[#071324] px-4 text-sm font-semibold text-[#F7F3E8] hover:border-[#4ADE80]/50 hover:bg-[#13294B]"
                  >
                    <KeyRound
                      className="h-4 w-4 text-[#4ADE80]"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span>Cambiar contraseña</span>
                  </button>
                )}

                {user ? (
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="press-tactile inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-4 text-sm font-semibold text-[#C5D8EC] hover:bg-[#13294B] hover:text-[#F7F3E8]"
                  >
                    <LogOut
                      className="h-4 w-4"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span>Cerrar sesión</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={exitGuestMode}
                    className="press-tactile inline-flex h-11 cursor-pointer items-center rounded-[10px] bg-[#0D7D67] px-6 text-sm font-semibold text-white hover:bg-[#0B6E5B]"
                  >
                    Crear cuenta o iniciar sesión
                  </button>
                )}

                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      setDeletePanelOpen((prev) => !prev);
                      setDeleteError(null);
                    }}
                    className="press-tactile inline-flex h-11 cursor-pointer items-center gap-2 rounded-[10px] border border-[#FF6B5B]/40 bg-[#071324] px-4 text-sm font-semibold text-[#FCA5A5] hover:bg-[#C93B2B]/22"
                  >
                    <Trash2
                      className="h-4 w-4"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span>Borrar cuenta</span>
                  </button>
                )}
              </div>

              {/* Panel de cambio de contraseña */}
              {user && (
                <AnimatedHeight isOpen={passwordPanelOpen}>
                  <div className="mt-5 rounded-[14px] border border-[#7DD3FC]/18 bg-[#071324] p-5">
                    <h3 className="font-display text-sm font-semibold text-[#F7F3E8]">
                      Cambiar contraseña de acceso
                    </h3>
                    {hasPasswordProvider ? (
                      <form
                        onSubmit={handleChangePasswordSubmit}
                        className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3"
                      >
                        <div>
                          <label
                            htmlFor="pwd-current"
                            className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                          >
                            Contraseña actual
                          </label>
                          <input
                            id="pwd-current"
                            type="password"
                            autoComplete="current-password"
                            value={currentPwd}
                            onChange={(e) => setCurrentPwd(e.target.value)}
                            className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#0B192E] px-3 text-sm text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pwd-new"
                            className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                          >
                            Nueva contraseña
                          </label>
                          <input
                            id="pwd-new"
                            type="password"
                            autoComplete="new-password"
                            value={newPwd}
                            onChange={(e) => setNewPwd(e.target.value)}
                            placeholder="Mínimo 6 caracteres"
                            className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#0B192E] px-3 text-sm text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none focus:border-[#4ADE80]"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="pwd-confirm"
                            className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
                          >
                            Repetir nueva contraseña
                          </label>
                          <input
                            id="pwd-confirm"
                            type="password"
                            autoComplete="new-password"
                            value={confirmPwd}
                            onChange={(e) => setConfirmPwd(e.target.value)}
                            className="h-10 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#0B192E] px-3 text-sm text-[#F7F3E8] outline-none focus:border-[#4ADE80]"
                          />
                        </div>

                        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                          <button
                            type="submit"
                            disabled={pwdSubmitting}
                            className="press-tactile h-10 cursor-pointer rounded-[10px] bg-[#0D7D67] px-5 text-xs font-semibold text-white hover:bg-[#0B6E5B] disabled:opacity-50"
                          >
                            {pwdSubmitting
                              ? "Actualizando…"
                              : "Actualizar contraseña"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPasswordPanelOpen(false)}
                            className="h-10 cursor-pointer rounded-[10px] px-3 text-xs font-medium text-[#B8CEE6] hover:text-[#F7F3E8]"
                          >
                            Cancelar
                          </button>
                        </div>

                        {pwdError && (
                          <p
                            role="alert"
                            className="text-xs font-medium text-[#FCA5A5] sm:col-span-3"
                          >
                            {pwdError}
                          </p>
                        )}
                        {pwdSuccess && (
                          <p
                            role="status"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7] sm:col-span-3"
                          >
                            <Check className="h-3.5 w-3.5" strokeWidth={2} />
                            <span>{pwdSuccess}</span>
                          </p>
                        )}
                      </form>
                    ) : (
                      <p className="mt-2 text-xs leading-relaxed text-[#B8CEE6]">
                        Tu cuenta accede mediante Google. Puedes gestionar tu
                        contraseña directamente desde los ajustes de seguridad
                        de tu cuenta de Google.
                      </p>
                    )}
                  </div>
                </AnimatedHeight>
              )}

              {/* Panel de borrado definitivo de cuenta */}
              {user && (
                <AnimatedHeight isOpen={deletePanelOpen}>
                  <form
                    onSubmit={handleDeleteAccountSubmit}
                    className="mt-5 rounded-[14px] border border-[#FF6B5B]/35 bg-[#C93B2B]/14 p-5"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#FCA5A5]"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[#FCA5A5]">
                          Eliminar cuenta permanentemente
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#E2E8F0]">
                          Esta acción borra tu perfil, tus electrodomésticos
                          guardados y todo el historial de facturas. Exporta una
                          copia en JSON antes si quieres conservarla.
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="delete-confirm-word"
                          className="mb-1.5 block text-xs font-medium text-[#E2E8F0]"
                        >
                          Escribe{" "}
                          <span className="font-mono font-semibold text-[#F6D54A]">
                            ELIMINAR
                          </span>{" "}
                          para confirmar
                        </label>
                        <input
                          id="delete-confirm-word"
                          type="text"
                          value={deleteConfirmText}
                          onChange={(e) => setDeleteConfirmText(e.target.value)}
                          placeholder="ELIMINAR"
                          className="h-10 w-full rounded-[10px] border border-[#FF6B5B]/40 bg-[#071324] px-3 font-mono text-sm text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none focus:border-[#FF6B5B]"
                        />
                      </div>

                      {hasPasswordProvider && (
                        <div>
                          <label
                            htmlFor="delete-current-pwd"
                            className="mb-1.5 block text-xs font-medium text-[#E2E8F0]"
                          >
                            Tu contraseña actual
                          </label>
                          <input
                            id="delete-current-pwd"
                            type="password"
                            autoComplete="current-password"
                            value={deletePwd}
                            onChange={(e) => setDeletePwd(e.target.value)}
                            className="h-10 w-full rounded-[10px] border border-[#FF6B5B]/40 bg-[#071324] px-3 text-sm text-[#F7F3E8] outline-none focus:border-[#FF6B5B]"
                          />
                        </div>
                      )}
                    </div>

                    {deleteError && (
                      <p
                        role="alert"
                        className="mt-3 text-xs font-medium text-[#FCA5A5]"
                      >
                        {deleteError}
                      </p>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button
                        type="submit"
                        disabled={deleteSubmitting}
                        className="press-tactile h-10 cursor-pointer rounded-[10px] bg-[#C93B2B] px-5 text-xs font-semibold text-white hover:bg-[#A82E20] disabled:opacity-50"
                      >
                        {deleteSubmitting
                          ? "Eliminando cuenta…"
                          : "Eliminar mi cuenta definitivamente"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeletePanelOpen(false);
                          setDeleteConfirmText("");
                          setDeletePwd("");
                          setDeleteError(null);
                        }}
                        className="h-10 cursor-pointer rounded-[10px] px-3 text-xs font-medium text-[#E2E8F0] hover:text-white"
                      >
                        Cancelar
                      </button>
                    </div>
                  </form>
                </AnimatedHeight>
              )}
            </section>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </div>
  );
}
