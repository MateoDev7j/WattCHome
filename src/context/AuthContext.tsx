"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import type { Appliance } from "@/data/appliances";
import { auth, googleProvider } from "@/lib/firebase";
import {
  createDefaultHomeState,
  ensureUserHomeDocument,
  mergeCatalogApplianceIntoState,
  mergeTrialBatchIntoState,
  saveUserHomeState,
  subscribeUserHomeState,
  type HomeState,
} from "@/lib/storage";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  homeState: HomeState;
  homeLoading: boolean;
  syncError: string | null;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  persistHomeState: (nextState: HomeState) => Promise<void>;
  addCatalogAppliance: (
    appliance: Appliance,
    overrides?: {
      quantity?: number;
      dailyMinutes?: number;
      daysPerWeek?: number;
      includeStandby?: boolean;
    }
  ) => Promise<HomeState>;
  addTrialBatch: (
    entries: ReadonlyArray<{
      appliance: Appliance;
      dailyHours: number;
      quantity: number;
    }>,
    pricePerKwh?: number
  ) => Promise<HomeState>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [homeState, setHomeState] = useState<HomeState>(() =>
    createDefaultHomeState()
  );
  const [homeLoading, setHomeLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      if (!firebaseUser) {
        setHomeState(createDefaultHomeState());
        setHomeLoading(false);
        setSyncError(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Sincronización en tiempo real con Cloud Firestore (users/{uid})
  useEffect(() => {
    if (!user) return;

    setHomeLoading(true);
    setSyncError(null);

    const unsubscribe = subscribeUserHomeState(
      user.uid,
      user.displayName,
      (nextState) => {
        setHomeState(nextState);
        setHomeLoading(false);
        setSyncError(null);
      },
      () => {
        setHomeLoading(false);
        setSyncError(
          "No se pudo sincronizar con Cloud Firestore. Comprueba tu conexión o las reglas de seguridad."
        );
      }
    );

    return () => unsubscribe();
  }, [user]);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim(),
      password
    );
    await ensureUserHomeDocument(
      credential.user.uid,
      credential.user.displayName
    );
  }, []);

  const registerWithEmail = useCallback(
    async (email: string, password: string, displayName?: string) => {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
      const trimmedName = displayName?.trim();
      if (trimmedName) {
        await updateProfile(credential.user, { displayName: trimmedName });
      }
      await ensureUserHomeDocument(
        credential.user.uid,
        trimmedName || credential.user.displayName
      );
    },
    []
  );

  const loginWithGoogle = useCallback(async () => {
    const credential = await signInWithPopup(auth, googleProvider);
    await ensureUserHomeDocument(
      credential.user.uid,
      credential.user.displayName
    );
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const persistHomeState = useCallback(
    async (nextState: HomeState) => {
      setHomeState(nextState);
      if (!user) return;
      try {
        await saveUserHomeState(user.uid, nextState);
        setSyncError(null);
      } catch {
        setSyncError("Error al guardar cambios en la nube. Inténtalo de nuevo.");
      }
    },
    [user]
  );

  const addCatalogAppliance = useCallback(
    async (
      appliance: Appliance,
      overrides?: {
        quantity?: number;
        dailyMinutes?: number;
        daysPerWeek?: number;
        includeStandby?: boolean;
      }
    ): Promise<HomeState> => {
      const nextState = mergeCatalogApplianceIntoState(
        homeState,
        appliance,
        overrides
      );
      await persistHomeState(nextState);
      return nextState;
    },
    [homeState, persistHomeState]
  );

  const addTrialBatch = useCallback(
    async (
      entries: ReadonlyArray<{
        appliance: Appliance;
        dailyHours: number;
        quantity: number;
      }>,
      pricePerKwh?: number
    ): Promise<HomeState> => {
      const nextState = mergeTrialBatchIntoState(
        homeState,
        entries,
        pricePerKwh
      );
      await persistHomeState(nextState);
      return nextState;
    },
    [homeState, persistHomeState]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      homeState,
      homeLoading,
      syncError,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      logout,
      persistHomeState,
      addCatalogAppliance,
      addTrialBatch,
    }),
    [
      user,
      loading,
      homeState,
      homeLoading,
      syncError,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      logout,
      persistHomeState,
      addCatalogAppliance,
      addTrialBatch,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe utilizarse dentro de AuthProvider.");
  }
  return ctx;
}
