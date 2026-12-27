import type { ApplianceCategory, ApplianceIconId } from "@/data/appliances";

export type PeriodMode = "diario" | "semanal" | "mensual";
export type SpaceType = "vivienda" | "oficina";

export const DEFAULT_PRICE_PER_KWH = 0.15;
export const PROJECTION_BADGE_LABEL = "Proyección estimada según uso medio";

export const PERIOD_TARGET_DAYS: Record<PeriodMode, number> = {
  diario: 1,
  semanal: 7,
  mensual: 30,
};

export interface UserProfile {
  name: string;
  spaceType: SpaceType;
  /** Precio de la energía en €/kWh (por defecto 0,15 €/kWh). */
  pricePerKwh: number;
  /** Fecha ISO en que el usuario comenzó a registrar su hogar. */
  fechaInicioRegistro: string;
}

export interface SavedAppliance {
  id: string;
  catalogId?: ApplianceIconId;
  name: string;
  category: ApplianceCategory;
  categoryLabel: string;
  /** Potencia activa en vatios (W). */
  watts: number;
  /** Potencia en reposo / stand-by en vatios (W). */
  standbyWatts: number;
  /** Número de unidades iguales en el espacio. */
  quantity: number;
  /** Minutos de uso en cada día activo (0 a 1440). */
  dailyMinutes: number;
  /** Días de uso a la semana (1 a 7). */
  daysPerWeek: number;
  /** Si se contabiliza el consumo fantasma / stand-by durante las horas inactivas. */
  includeStandby: boolean;
  isCustom?: boolean;
  imageUrl?: string;
  imageAlt?: string;
  savingTip?: string;
  addedAt: string;
}

export interface DevicePeriodMetrics {
  appliance: SavedAppliance;
  /** Horas medias diarias ponderadas por días/semana. */
  avgDailyActiveHours: number;
  /** Horas medias diarias en stand-by (0 si includeStandby es false). */
  avgDailyStandbyHours: number;
  dailyActiveKwh: number;
  dailyStandbyKwh: number;
  dailyTotalKwh: number;
  dailyCost: number;
  /** Consumo total del periodo objetivo (1, 7 o 30 días). */
  periodActiveKwh: number;
  periodStandbyKwh: number;
  periodKwh: number;
  periodCost: number;
  /** Consumo acumulado real hasta hoy (acotado al periodo objetivo). */
  accumulatedKwh: number;
  accumulatedCost: number;
  /** Porcentaje de peso sobre el consumo total del hogar en el periodo. */
  sharePercent: number;
}

export interface HomePeriodSummary {
  period: PeriodMode;
  targetDays: number;
  /** Días transcurridos desde fechaInicioRegistro (mínimo 1). */
  elapsedDays: number;
  /** Días efectivos usados para el dato acumulado (min(elapsedDays, targetDays)). */
  accumulatedDays: number;
  /** True si aún no han pasado 7 días reales (semanal) o 30 días reales (mensual). */
  isProjection: boolean;
  projectionBadge: string | null;
  pricePerKwh: number;
  /** Totales del periodo completo (dato real si se cumplió el plazo, o proyección estimada). */
  totalKwh: number;
  totalCost: number;
  totalActiveKwh: number;
  totalStandbyKwh: number;
  totalStandbyCost: number;
  /** Media diaria real del hogar. */
  dailyAvgKwh: number;
  dailyAvgCost: number;
  /** Consumo y coste acumulado real hasta hoy dentro del periodo. */
  accumulatedKwh: number;
  accumulatedCost: number;
  /** Desglose ordenado de mayor a menor consumo. */
  devices: DevicePeriodMetrics[];
  /** Top 3 electrodomésticos que más gastan. */
  topConsumers: DevicePeriodMetrics[];
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Calcula los días reales transcurridos desde fechaInicioRegistro hasta referenceDate.
 * Siempre devuelve al menos 1 día para reflejar el día en curso.
 */
export function getElapsedRegistrationDays(
  fechaInicioRegistro: string,
  referenceDate: Date = new Date()
): number {
  const start = new Date(fechaInicioRegistro);
  if (Number.isNaN(start.getTime())) return 1;

  const startUtc = Date.UTC(
    start.getFullYear(),
    start.getMonth(),
    start.getDate()
  );
  const refUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const diffDays = Math.floor((refUtc - startUtc) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diffDays);
}

/**
 * Calcula métricas puras de consumo y coste para un único dispositivo.
 */
export function calculateDeviceMetrics(
  appliance: SavedAppliance,
  period: PeriodMode,
  pricePerKwh: number,
  accumulatedDays: number
): Omit<DevicePeriodMetrics, "sharePercent"> {
  const targetDays = PERIOD_TARGET_DAYS[period];
  const safeWatts = Math.max(0, appliance.watts);
  const safeStandbyWatts = Math.max(0, appliance.standbyWatts);
  const safeQuantity = Math.max(1, Math.round(appliance.quantity));
  const safeMinutes = clamp(appliance.dailyMinutes, 0, 1440);
  const safeDaysPerWeek = clamp(Math.round(appliance.daysPerWeek), 1, 7);
  const safePrice = Math.max(0, pricePerKwh);

  const activeHoursPerActiveDay = safeMinutes / 60;
  const avgDailyActiveHours = activeHoursPerActiveDay * (safeDaysPerWeek / 7);
  const avgDailyStandbyHours = appliance.includeStandby
    ? Math.max(0, 24 - avgDailyActiveHours)
    : 0;

  const dailyActiveKwh = ((safeWatts * avgDailyActiveHours) / 1000) * safeQuantity;
  const dailyStandbyKwh =
    ((safeStandbyWatts * avgDailyStandbyHours) / 1000) * safeQuantity;
  const dailyTotalKwh = dailyActiveKwh + dailyStandbyKwh;
  const dailyCost = dailyTotalKwh * safePrice;

  const periodActiveKwh = dailyActiveKwh * targetDays;
  const periodStandbyKwh = dailyStandbyKwh * targetDays;
  const periodKwh = dailyTotalKwh * targetDays;
  const periodCost = periodKwh * safePrice;

  const effectiveAccumulatedDays = clamp(accumulatedDays, 1, targetDays);
  const accumulatedKwh = dailyTotalKwh * effectiveAccumulatedDays;
  const accumulatedCost = accumulatedKwh * safePrice;

  return {
    appliance,
    avgDailyActiveHours,
    avgDailyStandbyHours,
    dailyActiveKwh,
    dailyStandbyKwh,
    dailyTotalKwh,
    dailyCost,
    periodActiveKwh,
    periodStandbyKwh,
    periodKwh,
    periodCost,
    accumulatedKwh,
    accumulatedCost,
  };
}

/**
 * Motor principal de cálculo del hogar:
 * soporta Diario, Semanal y Mensual (30 días) con detección automática de proyección.
 */
export function calculateHomeSummary(
  appliances: ReadonlyArray<SavedAppliance>,
  profile: UserProfile,
  period: PeriodMode,
  referenceDate: Date = new Date()
): HomePeriodSummary {
  const targetDays = PERIOD_TARGET_DAYS[period];
  const elapsedDays = getElapsedRegistrationDays(
    profile.fechaInicioRegistro,
    referenceDate
  );
  const accumulatedDays = Math.min(elapsedDays, targetDays);
  const isProjection =
    (period === "semanal" && elapsedDays < 7) ||
    (period === "mensual" && elapsedDays < 30);

  const safePrice = Math.max(0, profile.pricePerKwh);

  const rawDevices = appliances.map((item) =>
    calculateDeviceMetrics(item, period, safePrice, accumulatedDays)
  );

  const totalKwh = rawDevices.reduce((sum, item) => sum + item.periodKwh, 0);
  const totalCost = rawDevices.reduce((sum, item) => sum + item.periodCost, 0);
  const totalActiveKwh = rawDevices.reduce(
    (sum, item) => sum + item.periodActiveKwh,
    0
  );
  const totalStandbyKwh = rawDevices.reduce(
    (sum, item) => sum + item.periodStandbyKwh,
    0
  );
  const totalStandbyCost = totalStandbyKwh * safePrice;

  const dailyAvgKwh = rawDevices.reduce(
    (sum, item) => sum + item.dailyTotalKwh,
    0
  );
  const dailyAvgCost = dailyAvgKwh * safePrice;

  const accumulatedKwh = rawDevices.reduce(
    (sum, item) => sum + item.accumulatedKwh,
    0
  );
  const accumulatedCost = rawDevices.reduce(
    (sum, item) => sum + item.accumulatedCost,
    0
  );

  const devices: DevicePeriodMetrics[] = rawDevices
    .map((item) => ({
      ...item,
      sharePercent: totalKwh > 0 ? (item.periodKwh / totalKwh) * 100 : 0,
    }))
    .sort((a, b) => b.periodCost - a.periodCost);

  return {
    period,
    targetDays,
    elapsedDays,
    accumulatedDays,
    isProjection,
    projectionBadge: isProjection ? PROJECTION_BADGE_LABEL : null,
    pricePerKwh: safePrice,
    totalKwh,
    totalCost,
    totalActiveKwh,
    totalStandbyKwh,
    totalStandbyCost,
    dailyAvgKwh,
    dailyAvgCost,
    accumulatedKwh,
    accumulatedCost,
    devices,
    topConsumers: devices.slice(0, 3),
  };
}

export function splitMinutes(totalMinutes: number): {
  hours: number;
  minutes: number;
} {
  const safe = Math.round(clamp(totalMinutes, 0, 1440));
  return {
    hours: Math.floor(safe / 60),
    minutes: safe % 60,
  };
}

export function formatMinutesLabel(totalMinutes: number): string {
  const { hours, minutes } = splitMinutes(totalMinutes);
  if (hours === 0) return `${minutes} min/día`;
  if (minutes === 0) return `${hours} h/día`;
  return `${hours} h ${minutes} min/día`;
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatKwh(kwh: number): string {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: kwh < 10 ? 2 : 1,
    maximumFractionDigits: kwh < 10 ? 2 : 1,
  }).format(Number.isFinite(kwh) ? kwh : 0)} kWh`;
}

export function formatWatts(watts: number): string {
  const safe = Number.isFinite(watts) ? watts : 0;
  const hasDecimals = safe % 1 !== 0;
  return `${new Intl.NumberFormat("es-ES", {
    useGrouping: "always",
    minimumFractionDigits: hasDecimals ? 1 : 0,
    maximumFractionDigits: hasDecimals ? 1 : 0,
  }).format(safe)} W`;
}

export function formatPricePerKwh(price: number): string {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(price) ? price : DEFAULT_PRICE_PER_KWH)} €/kWh`;
}

export function formatDecimalEs(value: number, decimals = 1): string {
  return new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(Number.isFinite(value) ? value : 0);
}
