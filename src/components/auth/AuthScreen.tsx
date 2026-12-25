"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { FirebaseError } from "firebase/app";
import { BrandMark } from "@/components/BrandMark";
import { InteractiveBulb } from "@/components/auth/InteractiveBulb";
import { PixelLightningMarquee } from "@/components/auth/PixelLightningMarquee";
import { useAuth } from "@/context/AuthContext";

type AuthMode = "login" | "register";

function mapFirebaseAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "Correo o contraseña incorrectos. Revisa tus datos e inténtalo de nuevo.";
      case "auth/email-already-in-use":
        return "Ya existe una cuenta registrada con ese correo electrónico.";
      case "auth/invalid-email":
        return "El formato del correo electrónico no es válido.";
      case "auth/weak-password":
        return "La contraseña debe tener al menos 6 caracteres.";
      case "auth/too-many-requests":
        return "Demasiados intentos fallidos. Espera unos minutos antes de reintentar.";
      case "auth/popup-closed-by-user":
        return "Se cerró la ventana de acceso con Google antes de completar el inicio de sesión.";
      case "auth/network-request-failed":
        return "Error de conexión. Comprueba tu red e inténtalo otra vez.";
      default:
        return "No se pudo completar la autenticación. Inténtalo de nuevo.";
    }
  }
  return "Ocurrió un error inesperado al iniciar sesión.";
}

export function AuthScreen() {
  const { loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Control de encendido progresivo y apagado suave de la bombilla SVG
  const [bulbIntensity, setBulbIntensity] = useState(0);
  const [shortCircuitKey, setShortCircuitKey] = useState(0);
  const idleTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
    };
  }, []);

  function updateBulbActivity(nextEmail: string, nextPassword: string, nextName: string) {
    const totalLength =
      nextEmail.trim().length +
      nextPassword.length +
      (mode === "register" ? nextName.trim().length : 0);

    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (totalLength === 0) {
      setBulbIntensity(0);
      return;
    }

    // Encendido progresivo proporcional al avance de escritura (de 0.24 hasta 1.0)
    const progressive = Math.min(1, 0.18 + totalLength / 18);
    setBulbIntensity(progressive);

    // Si el usuario deja de escribir, se atenúa y apaga suavemente
    idleTimerRef.current = window.setTimeout(() => {
      setBulbIntensity(0);
    }, 1500);
  }

  function triggerShortCircuit(message: string) {
    setErrorMessage(message);
    setBulbIntensity(0);
    setShortCircuitKey((prev) => prev + 1);
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerShortCircuit("Introduce un correo electrónico válido.");
      return;
    }

    if (password.length < 6) {
      triggerShortCircuit(
        "La contraseña debe contener al menos 6 caracteres."
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "login") {
        await loginWithEmail(trimmedEmail, password);
      } else {
        await registerWithEmail(trimmedEmail, password, name);
      }
    } catch (error) {
      triggerShortCircuit(mapFirebaseAuthError(error));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleAuth() {
    setErrorMessage(null);
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (error) {
      triggerShortCircuit(mapFirebaseAuthError(error));
    } finally {
      setGoogleSubmitting(false);
    }
  }

  const busy = submitting || googleSubmitting;

  return (
    <div className="relative z-10 flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-6">
      <motion.section
        aria-label="Acceso a WattCHome"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md overflow-hidden rounded-3xl border border-[#0A192F]/12 bg-white/95 shadow-[var(--shadow-apple-lg)] backdrop-blur-md"
      >
        {/* Banda superior retro Pixel-Art: izquierda -> derecha */}
        <div className="border-b border-[#0A192F]/8">
          <PixelLightningMarquee direction="ltr" />
        </div>

        {/* Cuerpo principal del formulario */}
        <div className="px-6 py-7 sm:px-8 sm:py-8">
          {/* Cabecera con bombilla interactiva y marca WattCHome */}
          <div className="text-center">
            <InteractiveBulb
              intensity={bulbIntensity}
              shortCircuitKey={shortCircuitKey}
            />

            <div className="mt-1 flex items-center justify-center">
              <BrandMark className="text-2xl sm:text-3xl" />
            </div>

            <p className="mt-1.5 text-xs font-medium text-[#475569] sm:text-sm">
              {mode === "login"
                ? "Inicia sesión para sincronizar tu hogar en la nube"
                : "Crea tu cuenta y guarda tus cálculos en cualquier dispositivo"}
            </p>
          </div>

          {/* Selector Login / Registro */}
          <div
            role="tablist"
            aria-label="Modo de acceso"
            className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFFAF0] p-1.5 ring-1 ring-[#0A192F]/10"
          >
            {(
              [
                { id: "login", label: "Iniciar sesión" },
                { id: "register", label: "Crear cuenta" },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchMode(tab.id)}
                  className={`relative cursor-pointer rounded-xl py-2.5 text-xs font-bold transition-colors sm:text-sm ${
                    active ? "text-white" : "text-[#0A192F]/75 hover:text-[#0A192F]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="auth-mode-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-[#0000CD] shadow-xs"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.24 }}
                  className="overflow-hidden"
                >
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]"
                  >
                    Nombre del hogar o usuario
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setName(val);
                      updateBulbActivity(email, password, val);
                    }}
                    placeholder="Ej. Casa de Mateo"
                    className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 px-4 py-3 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#475569]"
              >
                Correo electrónico
              </label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => {
                  const val = e.target.value;
                  setEmail(val);
                  updateBulbActivity(val, password, name);
                }}
                placeholder="tu@correo.com"
                className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 px-4 py-3 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-bold uppercase tracking-wider text-[#475569]"
                >
                  Contraseña
                </label>
                <span className="text-[11px] font-semibold text-[#475569]">
                  Mín. 6 caracteres
                </span>
              </div>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  required
                  value={password}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPassword(val);
                    updateBulbActivity(email, val, name);
                  }}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-[#0A192F]/12 bg-[#FFFAF0]/80 py-3 pl-4 pr-16 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-xl px-2 py-1 text-xs font-bold text-[#0000CD] hover:bg-[#ADD8E6]/35"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>

            {/* Banner de error con animación de sacudida en cortocircuito */}
            <AnimatePresence mode="wait">
              {errorMessage && (
                <motion.div
                  key={`err-${shortCircuitKey}`}
                  role="alert"
                  initial={{ opacity: 0, y: -6, x: 0 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    x: [0, -7, 7, -5, 5, -2, 0],
                  }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.42 }}
                  className="flex items-start gap-2 rounded-2xl border border-[#FF2D20]/30 bg-[#FF2D20]/10 px-3.5 py-2.5 text-xs font-bold text-[#B91C1C]"
                >
                  <span className="mt-0.5 shrink-0 text-[#FF2D20]" aria-hidden="true">
                    ⚡
                  </span>
                  <span>{errorMessage}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={busy}
              whileTap={{ scale: 0.985 }}
              className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#FFD700] px-5 py-3.5 text-sm font-extrabold text-[#0A192F] shadow-sm transition-all hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <span>Conectando...</span>
              ) : mode === "login" ? (
                <span>Entrar en WattCHome</span>
              ) : (
                <span>Crear cuenta gratis</span>
              )}
            </motion.button>
          </form>

          {/* Separador */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#0A192F]/10" />
            <span className="text-xs font-semibold text-[#475569]">
              o continúa con
            </span>
            <span className="h-px flex-1 bg-[#0A192F]/10" />
          </div>

          {/* Botón Google Sign-In */}
          <motion.button
            type="button"
            disabled={busy}
            whileTap={{ scale: 0.985 }}
            onClick={() => void handleGoogleAuth()}
            className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[#0A192F]/12 bg-white px-4 py-3 text-sm font-bold text-[#0A192F] shadow-2xs transition-colors hover:bg-[#FFFAF0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.56-5.17 3.56-8.82Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.27 14.27A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.27v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.37l4.01-3.1Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.63l4.01 3.1C6.22 6.88 8.87 4.77 12 4.77Z"
              />
            </svg>
            <span>
              {googleSubmitting ? "Abriendo Google..." : "Continuar con Google"}
            </span>
          </motion.button>
        </div>

        {/* Banda inferior retro Pixel-Art: derecha -> izquierda */}
        <div className="border-t border-[#0A192F]/8">
          <PixelLightningMarquee direction="rtl" />
        </div>
      </motion.section>
    </div>
  );
}
