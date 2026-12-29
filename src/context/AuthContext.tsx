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
import { FirebaseError } from "firebase/app";
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  getRedirectResult,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from "firebase/auth";
import type { Appliance } from "@/data/appliances";
import { deleteAllUserBills } from "@/lib/bills";
import { auth, googleProvider } from "@/lib/firebase";
import {
  createDefaultHomeState,
  deleteUserHomeDocument,
  ensureUserHomeDocument,
  mergeCatalogApplianceIntoState,
  mergeTrialBatchIntoState,
  saveUserHomeState,
  subscribeUserHomeState,
  type HomeState,
} from "@/lib/storage";

export interface AuthErrorDetails {
  code: string | null;
  message: string;
  isPopupBlocked: boolean;
}

export function formatFirebaseAuthError(error: unknown): AuthErrorDetails {
  const code =
    error instanceof FirebaseError
      ? error.code
      : typeof error === "object" &&
          error !== null &&
          "code" in error &&
          typeof (error as { code?: unknown }).code === "string"
        ? (error as { code: string }).code
        : null;

  const host =
    typeof window !== "undefined" && window.location.hostname
      ? window.location.hostname
      : "el dominio actual";

  switch (code) {
    case "auth/operation-not-allowed":
      return {
        code,
        message:
          "El inicio de sesión con Google está desactivado. Activa el proveedor «Google» en Firebase Console → Authentication → Sign-in method.",
        isPopupBlocked: false,
      };
    case "auth/unauthorized-domain":
      return {
        code,
        message: `El dominio «${host}» no está autorizado en Firebase. Añádelo en Firebase Console → Authentication → Settings → Dominios autorizados.`,
        isPopupBlocked: false,
      };
    case "auth/popup-blocked":
      return {
        code,
        message:
          "El navegador bloqueó la ventana emergente de Google. Permite las ventanas emergentes para este sitio y pulsa «Reintentar con Google».",
        isPopupBlocked: true,
      };
    case "auth/popup-closed-by-user":
      return {
        code,
        message:
          "Se cerró la ventana de acceso con Google antes de completar el inicio de sesión.",
        isPopupBlocked: false,
      };
    case "auth/cancelled-popup-request":
      return {
        code,
        message:
          "Se canceló la solicitud anterior de ventana emergente. Pulsa de nuevo para continuar con Google.",
        isPopupBlocked: false,
      };
    case "auth/account-exists-with-different-credential":
      return {
        code,
        message:
          "Ya existe una cuenta con ese correo usando otro método de acceso. Entra con correo y contraseña.",
        isPopupBlocked: false,
      };
    case "auth/invalid-api-key":
      return {
        code,
        message:
          "La clave API de Firebase no es válida. Revisa las variables NEXT_PUBLIC_FIREBASE_* en .env.local.",
        isPopupBlocked: false,
      };
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return {
        code,
        message:
          "Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.",
        isPopupBlocked: false,
      };
    case "auth/email-already-in-use":
      return {
        code,
        message:
          "Ya existe una cuenta registrada con ese correo electrónico.",
        isPopupBlocked: false,
      };
    case "auth/invalid-email":
    case "auth/missing-email":
      return {
        code,
        message: "El formato del correo electrónico no es válido.",
        isPopupBlocked: false,
      };
    case "auth/weak-password":
      return {
        code,
        message: "La contraseña debe tener al menos 6 caracteres.",
        isPopupBlocked: false,
      };
    case "auth/requires-recent-login":
      return {
        code,
        message:
          "Por seguridad necesitas volver a autenticarte recientemente antes de realizar esta acción.",
        isPopupBlocked: false,
      };
    case "auth/too-many-requests":
      return {
        code,
        message:
          "Demasiados intentos fallidos. Espera unos minutos antes de reintentar.",
        isPopupBlocked: false,
      };
    case "auth/network-request-failed":
      return {
        code,
        message: "Error de conexión. Comprueba tu red e inténtalo otra vez.",
        isPopupBlocked: false,
      };
    default:
      return {
        code,
        message: code
          ? `No se pudo completar la autenticación (${code}). Revisa la configuración de Firebase e inténtalo de nuevo.`
          : "Ocurrió un error inesperado al iniciar sesión.",
        isPopupBlocked: false,
      };
  }
}

const GUEST_STORAGE_KEY = "wattchome_guest_mode";

interface AuthContextValue {
  user: User | null;
  isGuest: boolean;
  loading: boolean;
  homeState: HomeState;
  homeLoading: boolean;
  syncError: string | null;
  guestPromptReason: string | null;
  enterAsGuest: () => void;
  exitGuestMode: () => void;
  openGuestPrompt: (reason?: string) => void;
  closeGuestPrompt: () => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  hasPasswordProvider: boolean;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<void>;
  deleteAccount: (currentPassword?: string) => Promise<void>;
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
  const [isGuest, setIsGuest] = useState(false);
  const [guestPromptReason, setGuestPromptReason] = useState<string | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [homeState, setHomeState] = useState<HomeState>(() =>
    createDefaultHomeState()
  );
  const [homeLoading, setHomeLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Recuperar modo invitado de la sesión del navegador al cargar
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(GUEST_STORAGE_KEY) === "1") {
        setIsGuest(true);
      }
    } catch {
      // Ignorar si sessionStorage no está disponible
    }
  }, []);

  // Completar inicio de sesión si regresamos de signInWithRedirect
  useEffect(() => {
    void getRedirectResult(auth)
      .then(async (credential) => {
        if (!credential?.user) return;
        const displayName =
          credential.user.displayName?.trim() ||
          credential.user.email?.split("@")[0] ||
          null;
        try {
          const loadedState = await ensureUserHomeDocument(
            credential.user.uid,
            displayName
          );
          setHomeState(loadedState);
        } catch {
          // La suscripción en tiempo real volverá a intentarlo
        }
      })
      .catch(() => {
        // Sin redirección pendiente o cancelada por el usuario
      });
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      if (firebaseUser) {
        setIsGuest(false);
        setGuestPromptReason(null);
        try {
          window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
        } catch {
          // Ignorar
        }
      } else {
        setHomeState(createDefaultHomeState());
        setHomeLoading(false);
        setSyncError(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Sincronización en tiempo real de los datos del hogar en la nube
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
          "No se pudieron sincronizar tus datos ahora mismo. Comprueba tu conexión e inténtalo de nuevo."
        );
      }
    );

    return () => unsubscribe();
  }, [user]);

  const enterAsGuest = useCallback(() => {
    setIsGuest(true);
    setGuestPromptReason(null);
    setSyncError(null);
    try {
      window.sessionStorage.setItem(GUEST_STORAGE_KEY, "1");
    } catch {
      // Ignorar
    }
  }, []);

  const exitGuestMode = useCallback(() => {
    setIsGuest(false);
    setGuestPromptReason(null);
    try {
      window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignorar
    }
  }, []);

  const openGuestPrompt = useCallback((reason?: string) => {
    setGuestPromptReason(
      reason ??
        "Crea una cuenta gratuita o entra con Google para guardar tus electrodomésticos y facturas en la nube."
    );
  }, []);

  const closeGuestPrompt = useCallback(() => {
    setGuestPromptReason(null);
  }, []);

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

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const hasPasswordProvider = useMemo(
    () =>
      Boolean(
        user?.providerData.some((provider) => provider.providerId === "password")
      ),
    [user]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email) {
        throw new Error("No hay una sesión activa con correo y contraseña.");
      }
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);
      await updatePassword(currentUser, newPassword);
    },
    []
  );

  const deleteAccount = useCallback(async (currentPassword?: string) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const usesPassword = currentUser.providerData.some(
      (provider) => provider.providerId === "password"
    );
    const usesGoogle = currentUser.providerData.some(
      (provider) => provider.providerId === "google.com"
    );

    if (usesPassword && currentUser.email && currentPassword) {
      const credential = EmailAuthProvider.credential(
        currentUser.email,
        currentPassword
      );
      await reauthenticateWithCredential(currentUser, credential);
    } else if (usesGoogle && !usesPassword) {
      await reauthenticateWithPopup(currentUser, googleProvider);
    }

    const uid = currentUser.uid;
    try {
      await deleteAllUserBills(uid);
      await deleteUserHomeDocument(uid);
    } catch {
      // Continuar con el borrado del usuario si ya no existía el documento
    }

    await deleteUser(currentUser);
    setIsGuest(false);
    setGuestPromptReason(null);
    setHomeState(createDefaultHomeState());
    try {
      window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignorar
    }
  }, []);

  const loginWithGoogle = useCallback(() => {
    // Llamada directa y síncrona en el stack del evento onClick; fallback automático a redirect si el popup se bloquea
    const popupPromise = signInWithPopup(auth, googleProvider);
    return popupPromise
      .then(async (credential) => {
        const displayName =
          credential.user.displayName?.trim() ||
          credential.user.email?.split("@")[0] ||
          null;
        try {
          const loadedState = await ensureUserHomeDocument(
            credential.user.uid,
            displayName
          );
          setHomeState(loadedState);
        } catch {
          setSyncError(
            "Sesión iniciada con Google, pero no se pudo cargar el perfil inicial. Reintenta en unos segundos."
          );
        }
      })
      .catch(async (error: unknown) => {
        const code =
          error instanceof FirebaseError
            ? error.code
            : typeof error === "object" &&
                error !== null &&
                "code" in error &&
                typeof (error as { code?: unknown }).code === "string"
              ? (error as { code: string }).code
              : null;

        if (
          code === "auth/popup-blocked" ||
          code === "auth/operation-not-supported-in-this-environment"
        ) {
          await signInWithRedirect(auth, googleProvider);
          return;
        }
        throw error;
      });
  }, []);

  const logout = useCallback(async () => {
    setIsGuest(false);
    setGuestPromptReason(null);
    try {
      window.sessionStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignorar
    }
    if (auth.currentUser) {
      await signOut(auth);
    }
  }, []);

  const persistHomeState = useCallback(
    async (nextState: HomeState) => {
      if (!user) return;
      setHomeState(nextState);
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
      if (!user) {
        return homeState;
      }
      const nextState = mergeCatalogApplianceIntoState(
        homeState,
        appliance,
        overrides
      );
      await persistHomeState(nextState);
      return nextState;
    },
    [homeState, persistHomeState, user]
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
      if (!user) {
        return homeState;
      }
      const nextState = mergeTrialBatchIntoState(
        homeState,
        entries,
        pricePerKwh
      );
      await persistHomeState(nextState);
      return nextState;
    },
    [homeState, persistHomeState, user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isGuest,
      loading,
      homeState,
      homeLoading,
      syncError,
      guestPromptReason,
      enterAsGuest,
      exitGuestMode,
      openGuestPrompt,
      closeGuestPrompt,
      loginWithEmail,
      registerWithEmail,
      resetPassword,
      hasPasswordProvider,
      changePassword,
      deleteAccount,
      loginWithGoogle,
      logout,
      persistHomeState,
      addCatalogAppliance,
      addTrialBatch,
    }),
    [
      user,
      isGuest,
      loading,
      homeState,
      homeLoading,
      syncError,
      guestPromptReason,
      enterAsGuest,
      exitGuestMode,
      openGuestPrompt,
      closeGuestPrompt,
      loginWithEmail,
      registerWithEmail,
      resetPassword,
      hasPasswordProvider,
      changePassword,
      deleteAccount,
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
