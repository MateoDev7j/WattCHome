import {
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import type { Appliance, ApplianceCategory } from "@/data/appliances";
import {
  DEFAULT_PRICE_PER_KWH,
  clamp,
  type SavedAppliance,
  type SpaceType,
  type UserProfile,
} from "@/lib/calculator";
import { db } from "@/lib/firebase";

export interface HomeState {
  profile: UserProfile;
  appliances: SavedAppliance[];
}

/**
 * Esquema exacto guardado en Cloud Firestore en `users/{uid}`.
 */
export interface FirestoreUserDocument {
  nombre: string;
  tipoEspacio: SpaceType;
  tarifaKwh: number;
  fechaInicioRegistro: string;
  electrodomesticosGuardados: SavedAppliance[];
  updatedAt?: string;
}

export function createDefaultProfile(displayName?: string | null): UserProfile {
  return {
    name:
      displayName && displayName.trim().length > 0
        ? displayName.trim()
        : "Mi Hogar",
    spaceType: "vivienda",
    pricePerKwh: DEFAULT_PRICE_PER_KWH,
    fechaInicioRegistro: new Date().toISOString().slice(0, 10),
  };
}

export function createDefaultHomeState(displayName?: string | null): HomeState {
  return {
    profile: createDefaultProfile(displayName),
    appliances: [],
  };
}

function sanitizeSavedAppliance(item: SavedAppliance): SavedAppliance {
  const clean: SavedAppliance = {
    id: item.id,
    name: item.name,
    category: item.category,
    categoryLabel: item.categoryLabel,
    watts: Math.max(1, Math.round(item.watts)),
    standbyWatts: Math.max(0, Number(item.standbyWatts) || 0),
    quantity: Math.max(1, Math.min(20, Math.round(item.quantity || 1))),
    dailyMinutes: Math.round(clamp(item.dailyMinutes, 0, 1440)),
    daysPerWeek: clamp(Math.round(item.daysPerWeek || 7), 1, 7),
    includeStandby: Boolean(item.includeStandby),
    addedAt: item.addedAt || new Date().toISOString(),
  };

  if (item.catalogId) clean.catalogId = item.catalogId;
  if (typeof item.isCustom === "boolean") clean.isCustom = item.isCustom;
  if (item.imageUrl) clean.imageUrl = item.imageUrl;
  if (item.imageAlt) clean.imageAlt = item.imageAlt;
  if (item.savingTip) clean.savingTip = item.savingTip;

  return clean;
}

export function homeStateToFirestoreDoc(
  state: HomeState
): FirestoreUserDocument {
  return {
    nombre: state.profile.name.trim() || "Mi Hogar",
    tipoEspacio: state.profile.spaceType === "oficina" ? "oficina" : "vivienda",
    tarifaKwh:
      Number.isFinite(state.profile.pricePerKwh) &&
      state.profile.pricePerKwh > 0
        ? state.profile.pricePerKwh
        : DEFAULT_PRICE_PER_KWH,
    fechaInicioRegistro:
      state.profile.fechaInicioRegistro &&
      state.profile.fechaInicioRegistro.length >= 10
        ? state.profile.fechaInicioRegistro.slice(0, 10)
        : new Date().toISOString().slice(0, 10),
    electrodomesticosGuardados: state.appliances.map(sanitizeSavedAppliance),
    updatedAt: new Date().toISOString(),
  };
}

export function firestoreDocToHomeState(
  raw: Partial<FirestoreUserDocument> | undefined,
  fallbackName?: string | null
): HomeState {
  const defaults = createDefaultProfile(fallbackName);
  if (!raw) {
    return { profile: defaults, appliances: [] };
  }

  const profile: UserProfile = {
    name:
      typeof raw.nombre === "string" && raw.nombre.trim().length > 0
        ? raw.nombre.trim()
        : defaults.name,
    spaceType: raw.tipoEspacio === "oficina" ? "oficina" : "vivienda",
    pricePerKwh:
      typeof raw.tarifaKwh === "number" &&
      Number.isFinite(raw.tarifaKwh) &&
      raw.tarifaKwh > 0
        ? raw.tarifaKwh
        : defaults.pricePerKwh,
    fechaInicioRegistro:
      typeof raw.fechaInicioRegistro === "string" &&
      raw.fechaInicioRegistro.length >= 10
        ? raw.fechaInicioRegistro.slice(0, 10)
        : defaults.fechaInicioRegistro,
  };

  const appliances: SavedAppliance[] = Array.isArray(
    raw.electrodomesticosGuardados
  )
    ? raw.electrodomesticosGuardados
        .filter(
          (item): item is SavedAppliance =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.name === "string" &&
            typeof item.watts === "number"
        )
        .map(sanitizeSavedAppliance)
    : [];

  return { profile, appliances };
}

export async function ensureUserHomeDocument(
  uid: string,
  displayName?: string | null
): Promise<HomeState> {
  const userRef = doc(db, "users", uid);
  const snapshot = await getDoc(userRef);

  if (snapshot.exists()) {
    return firestoreDocToHomeState(
      snapshot.data() as Partial<FirestoreUserDocument>,
      displayName
    );
  }

  const initialState = createDefaultHomeState(displayName);
  await setDoc(userRef, homeStateToFirestoreDoc(initialState), { merge: true });
  return initialState;
}

export function subscribeUserHomeState(
  uid: string,
  displayName: string | null | undefined,
  onData: (state: HomeState) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const userRef = doc(db, "users", uid);

  return onSnapshot(
    userRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(
          firestoreDocToHomeState(
            snapshot.data() as Partial<FirestoreUserDocument>,
            displayName
          )
        );
      } else {
        const initialState = createDefaultHomeState(displayName);
        onData(initialState);
        void setDoc(userRef, homeStateToFirestoreDoc(initialState), {
          merge: true,
        }).catch((err: unknown) => {
          if (onError && err instanceof Error) onError(err);
        });
      }
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveUserHomeState(
  uid: string,
  state: HomeState
): Promise<void> {
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, homeStateToFirestoreDoc(state), { merge: true });
}

export async function deleteUserHomeDocument(uid: string): Promise<void> {
  const userRef = doc(db, "users", uid);
  await deleteDoc(userRef);
}

export function catalogToSavedAppliance(
  appliance: Appliance,
  overrides?: {
    quantity?: number;
    dailyMinutes?: number;
    daysPerWeek?: number;
    includeStandby?: boolean;
  }
): SavedAppliance {
  const defaultMinutes = Math.round(
    clamp(appliance.recommendedDailyHours * 60, 5, 1440)
  );
  return {
    id: appliance.id,
    catalogId: appliance.id,
    name: appliance.name,
    category: appliance.category,
    categoryLabel: appliance.categoryLabel,
    watts: appliance.avgWatts,
    standbyWatts: appliance.standbyWatts,
    quantity: Math.max(1, Math.round(overrides?.quantity ?? 1)),
    dailyMinutes: Math.round(
      clamp(overrides?.dailyMinutes ?? defaultMinutes, 0, 1440)
    ),
    daysPerWeek: clamp(Math.round(overrides?.daysPerWeek ?? 7), 1, 7),
    includeStandby: overrides?.includeStandby ?? appliance.standbyWatts > 0,
    isCustom: false,
    imageUrl: appliance.imageUrl,
    imageAlt: appliance.imageAlt,
    savingTip: appliance.savingTip,
    addedAt: new Date().toISOString(),
  };
}

export function createCustomSavedAppliance(input: {
  name: string;
  category: ApplianceCategory;
  categoryLabel: string;
  watts: number;
  standbyWatts?: number;
  dailyMinutes: number;
  daysPerWeek?: number;
}): SavedAppliance {
  const slug = input.name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  return {
    id: `custom-${slug || "aparato"}-${Date.now()}`,
    name: input.name.trim(),
    category: input.category,
    categoryLabel: input.categoryLabel,
    watts: Math.max(1, Math.round(input.watts)),
    standbyWatts: Math.max(0, Number((input.standbyWatts ?? 0).toFixed(1))),
    quantity: 1,
    dailyMinutes: Math.round(clamp(input.dailyMinutes, 5, 1440)),
    daysPerWeek: clamp(Math.round(input.daysPerWeek ?? 7), 1, 7),
    includeStandby: (input.standbyWatts ?? 0) > 0,
    isCustom: true,
    addedAt: new Date().toISOString(),
  };
}

/**
 * Calcula el siguiente estado al añadir un electrodoméstico del catálogo.
 */
export function mergeCatalogApplianceIntoState(
  current: HomeState,
  appliance: Appliance,
  overrides?: {
    quantity?: number;
    dailyMinutes?: number;
    daysPerWeek?: number;
    includeStandby?: boolean;
  }
): HomeState {
  const isFirstAppliance = current.appliances.length === 0;
  const existing = current.appliances.find(
    (item) => item.catalogId === appliance.id || item.id === appliance.id
  );

  const nextAppliances = existing
    ? current.appliances.map((item) =>
        item.id === existing.id
          ? {
              ...item,
              quantity: Math.min(
                20,
                item.quantity + Math.max(1, overrides?.quantity ?? 1)
              ),
              dailyMinutes: overrides?.dailyMinutes ?? item.dailyMinutes,
              daysPerWeek: overrides?.daysPerWeek ?? item.daysPerWeek,
            }
          : item
      )
    : [...current.appliances, catalogToSavedAppliance(appliance, overrides)];

  return {
    profile: isFirstAppliance
      ? {
          ...current.profile,
          fechaInicioRegistro: new Date().toISOString().slice(0, 10),
        }
      : current.profile,
    appliances: nextAppliances,
  };
}

/**
 * Calcula el siguiente estado al guardar un lote desde "Haz tu primera prueba".
 */
export function mergeTrialBatchIntoState(
  current: HomeState,
  entries: ReadonlyArray<{
    appliance: Appliance;
    dailyHours: number;
    quantity: number;
  }>,
  pricePerKwh?: number
): HomeState {
  const isFirstBatch = current.appliances.length === 0;
  const updatedList = [...current.appliances];

  for (const entry of entries) {
    const dailyMinutes = Math.round(clamp(entry.dailyHours * 60, 5, 1440));
    const idx = updatedList.findIndex(
      (item) =>
        item.catalogId === entry.appliance.id || item.id === entry.appliance.id
    );

    if (idx >= 0) {
      updatedList[idx] = {
        ...updatedList[idx],
        quantity: Math.min(20, Math.max(1, entry.quantity)),
        dailyMinutes,
      };
    } else {
      updatedList.push(
        catalogToSavedAppliance(entry.appliance, {
          quantity: entry.quantity,
          dailyMinutes,
          daysPerWeek: 7,
          includeStandby: entry.appliance.standbyWatts > 0,
        })
      );
    }
  }

  return {
    profile: {
      ...current.profile,
      pricePerKwh:
        typeof pricePerKwh === "number" && pricePerKwh > 0
          ? pricePerKwh
          : current.profile.pricePerKwh,
      fechaInicioRegistro: isFirstBatch
        ? new Date().toISOString().slice(0, 10)
        : current.profile.fechaInicioRegistro,
    },
    appliances: updatedList,
  };
}

/**
 * Descarga una copia de seguridad en formato .json con el perfil y los dispositivos guardados.
 */
export function downloadHomeBackupJson(state: HomeState): void {
  if (typeof window === "undefined") return;
  const payload = {
    app: "WattCHome",
    version: 2,
    storage: "firestore",
    exportedAt: new Date().toISOString(),
    ...homeStateToFirestoreDoc(state),
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const datePart = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `wattchome-copia-${datePart}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
