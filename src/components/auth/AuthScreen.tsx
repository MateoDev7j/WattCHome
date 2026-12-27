"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Check } from "lucide-react";
import { ApplianceIcon } from "@/components/ApplianceIcon";
import { BrandGlyph, BrandMark } from "@/components/BrandMark";
import { InteractiveBulb } from "@/components/auth/InteractiveBulb";
import { formatFirebaseAuthError, useAuth } from "@/context/AuthContext";

type AuthMode = "login" | "register";

export function AuthScreen() {
  const {
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    loginWithGoogle,
    enterAsGuest,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [resetPanelOpen, setResetPanelOpen] = useState(false);
  const [resetSending, setResetSending] = useState(false);
  const [resetSuccessMessage, setResetSuccessMessage] = useState<string | null>(
    null
  );

  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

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

  function updateBulbActivity(
    nextEmail: string,
    nextPassword: string,
    nextName: string
  ) {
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

    const progressive = Math.min(1, 0.24 + totalLength / 16);
    setBulbIntensity(progressive);

    idleTimerRef.current = window.setTimeout(() => {
      setBulbIntensity(0);
    }, 1500);
  }

  function triggerShortCircuit(message: string, code: string | null = null) {
    setErrorMessage(message);
    setErrorCode(code);
    setBulbIntensity(0);
    setShortCircuitKey((prev) => prev + 1);
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setResetPanelOpen(false);
    setResetSuccessMessage(null);
    setErrorMessage(null);
    setErrorCode(null);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setErrorCode(null);
    setResetSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerShortCircuit("Introduce un correo electrónico válido.");
      return;
    }

    if (password.length < 6) {
      triggerShortCircuit("La contraseña debe tener al menos 6 caracteres.");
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
      const details = formatFirebaseAuthError(error);
      triggerShortCircuit(details.message, details.code);
    } finally {
      setSubmitting(false);
    }
  }

  async function handlePasswordReset() {
    setErrorMessage(null);
    setErrorCode(null);
    setResetSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      triggerShortCircuit(
        "Escribe primero tu correo arriba para enviarte el enlace de recuperación."
      );
      return;
    }

    setResetSending(true);
    try {
      await resetPassword(trimmedEmail);
      setResetSuccessMessage(
        `Hemos enviado un enlace de recuperación a ${trimmedEmail}. Revisa tu bandeja de entrada o correo no deseado.`
      );
    } catch (error) {
      const details = formatFirebaseAuthError(error);
      triggerShortCircuit(details.message, details.code);
    } finally {
      setResetSending(false);
    }
  }

  function handleGoogleAuth() {
    if (submitting || googleSubmitting) return;
    const authPromise = loginWithGoogle();
    setErrorMessage(null);
    setErrorCode(null);
    setResetSuccessMessage(null);
    setGoogleSubmitting(true);

    authPromise
      .catch((error: unknown) => {
        const details = formatFirebaseAuthError(error);
        triggerShortCircuit(details.message, details.code);
      })
      .finally(() => {
        setGoogleSubmitting(false);
      });
  }

  const busy = submitting || googleSubmitting || resetSending;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F6F2] px-4 py-10 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12"
      >
        {/* Columna izquierda: Propuesta de valor + ejemplo real + acceso invitado */}
        <section
          aria-label="Qué es WattCHome"
          className="flex flex-col space-y-8 lg:col-span-6"
        >
          <div>
            <div className="inline-flex items-center gap-2.5">
              <BrandGlyph className="h-6 w-6 shrink-0" />
              <BrandMark className="text-2xl" />
            </div>

            <h1 className="mt-6 text-3xl font-medium leading-[1.12] tracking-[-0.025em] text-[#14181F] sm:text-[40px]">
              Descubre qué aparatos disparan tu factura de luz
            </h1>

            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-[#4E5563] sm:text-base">
              Calcula en segundos cuánto consume cada electrodoméstico en España,
              detecta el gasto en stand-by y compáralo con tus recibos reales sin
              sensores ni instalaciones.
            </p>
          </div>

          {/* Tarjeta de ejemplo real con lectura de contador (Signature detail) */}
          <div className="rounded-2xl border border-[#14181F]/8 bg-white p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between gap-2 text-xs text-[#636A78]">
              <span className="font-mono tabular-nums">
                Ejemplo real · 0,15 €/kWh
              </span>
              <span>Cocina</span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F0EEE8]">
                  <ApplianceIcon id="horno" className="h-8 w-8" />
                </div>
                <div>
                  <p className="text-base font-medium text-[#14181F]">
                    Horno eléctrico
                  </p>
                  <p className="mt-0.5 font-mono text-xs tabular-nums text-[#636A78]">
                    4 usos/sem · 2.000 W
                  </p>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="block font-mono text-xl font-medium tabular-nums text-[#1D4ED8] sm:text-2xl">
                  9,00 €
                </span>
                <span className="block text-xs text-[#636A78]">al mes</span>
              </div>
            </div>

            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#F0EEE8]">
              <div className="h-full w-2/5 rounded-full bg-[#E08E0B]" />
            </div>
          </div>

          {/* Lista limpia de valor + botón secundario Modo Invitado */}
          <div className="space-y-6">
            <ul className="grid grid-cols-1 gap-2.5 text-sm text-[#4E5563] sm:grid-cols-3">
              {[
                "30 aparatos listos",
                "Simulador en vivo",
                "Historial de facturas",
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#636A78]"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div>
              <button
                type="button"
                onClick={enterAsGuest}
                className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#14181F]/14 bg-white px-4 py-2.5 text-sm font-medium text-[#14181F] shadow-[var(--shadow-card)] transition-[background-color,border-color,transform] duration-150 hover:border-[#14181F]/24 hover:bg-[#F0EEE8] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] sm:w-auto sm:px-5"
              >
                <span>Probar sin registrarme (Modo Invitado)</span>
                <ArrowRight
                  className="h-4 w-4 text-[#636A78]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </section>

        {/* Columna derecha: Formulario sereno con la bombilla pixel-art */}
        <section
          aria-label="Acceso a WattCHome"
          className="w-full rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-float)] sm:p-8 lg:col-span-6"
        >
          <div className="text-center">
            <InteractiveBulb
              intensity={bulbIntensity}
              shortCircuitKey={shortCircuitKey}
            />
            <h2 className="mt-2 text-xl font-medium tracking-[-0.015em] text-[#14181F]">
              {mode === "login"
                ? "Accede a tu hogar"
                : "Crea tu cuenta gratuita"}
            </h2>
            <p className="mt-1 text-sm text-[#4E5563]">
              {mode === "login"
                ? "Consulta tus aparatos y facturas desde cualquier dispositivo"
                : "Guarda tus estimaciones y seguimiento mensual en la nube"}
            </p>
          </div>

          {/* Selector Iniciar sesión / Crear cuenta */}
          <div
            role="tablist"
            aria-label="Modo de acceso"
            className="mt-6 grid grid-cols-2 gap-1 rounded-xl bg-[#F0EEE8] p-1"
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
                  className={`min-h-[40px] cursor-pointer rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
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

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <AnimatePresence initial={false}>
              {mode === "register" && (
                <motion.div
                  key="name-field"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <label
                    htmlFor="auth-name"
                    className="mb-1.5 block text-sm font-medium text-[#14181F]"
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
                    placeholder="Casa de Laura"
                    className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-white px-3.5 text-sm text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-medium text-[#14181F]"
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
                className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-white px-3.5 text-sm text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[#14181F]"
                >
                  Contraseña
                </label>
                {mode === "login" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setResetPanelOpen((prev) => !prev);
                      setErrorMessage(null);
                      setResetSuccessMessage(null);
                    }}
                    className="cursor-pointer text-xs font-medium text-[#1D4ED8] underline-offset-4 transition-colors duration-150 hover:text-[#1E40AF] hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                ) : (
                  <span className="text-xs text-[#636A78]">
                    Mínimo 6 caracteres
                  </span>
                )}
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
                  className="h-11 w-full rounded-lg border border-[#14181F]/14 bg-white pl-3.5 pr-16 text-sm text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer rounded-md px-2 py-1 text-xs font-medium text-[#4E5563] transition-colors duration-150 hover:bg-[#F0EEE8] hover:text-[#14181F]"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>

            {/* Recuperación inline */}
            <AnimatePresence initial={false}>
              {mode === "login" && resetPanelOpen && (
                <motion.div
                  key="reset-panel"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl border border-[#14181F]/10 bg-[#F7F6F2] p-4 text-xs">
                    <p className="text-[#4E5563]">
                      Te enviaremos un enlace seguro a tu correo para definir una
                      nueva contraseña.
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handlePasswordReset()}
                        className="h-9 cursor-pointer rounded-lg bg-[#14181F] px-3.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#14181F]/90 disabled:opacity-50"
                      >
                        {resetSending ? "Enviando enlace" : "Enviar enlace"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setResetPanelOpen(false)}
                        className="h-9 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#4E5563] hover:text-[#14181F]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {resetSuccessMessage && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-[#15803D]/20 bg-[#15803D]/6 px-3.5 py-3 text-xs text-[#15803D]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>{resetSuccessMessage}</span>
              </div>
            )}

            <AnimatePresence mode="wait">
              {errorMessage && (
                <motion.div
                  key={`err-${shortCircuitKey}`}
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-2.5 rounded-xl border border-[#CE2C24]/25 bg-[#CE2C24]/6 px-3.5 py-3 text-xs text-[#CE2C24]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    {errorCode && (
                      <span className="inline-block font-mono text-[11px] text-[#991B1B]">
                        {errorCode}
                      </span>
                    )}
                    <p className="leading-relaxed text-[#14181F]">
                      {errorMessage}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full cursor-pointer items-center justify-center rounded-lg bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#F0EEE8] disabled:text-[#636A78]"
            >
              {submitting
                ? "Conectando..."
                : mode === "login"
                  ? "Entrar en WattCHome"
                  : "Crear cuenta gratis"}
            </button>
          </form>

          {/* Separador */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#14181F]/8" />
            <span className="text-xs text-[#636A78]">o continúa con</span>
            <span className="h-px flex-1 bg-[#14181F]/8" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleAuth}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-lg border border-[#14181F]/14 bg-white px-4 text-sm font-medium text-[#14181F] transition-[background-color,transform] duration-150 hover:bg-[#F7F6F2] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-4 w-4 shrink-0"
              aria-hidden="true"
            >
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
          </button>
        </section>
      </motion.div>
    </div>
  );
}
