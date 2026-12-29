"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { AlertCircle, ArrowRight, Check } from "lucide-react";
import {
  BrandGlyph,
  BrandMark,
  PixelBoltGlyph,
} from "@/components/BrandMark";
import { InteractiveBulb } from "@/components/auth/InteractiveBulb";
import {
  AnimatedHeight,
  AnimatedNumber,
} from "@/components/motion/MotionPrimitives";
import { formatFirebaseAuthError, useAuth } from "@/context/AuthContext";
import { APPLIANCES, getApplianceById } from "@/data/appliances";
import {
  DEFAULT_PRICE_PER_KWH,
  formatPricePerKwh,
  formatWatts,
} from "@/lib/calculator";
import { EASE_EXIT, EASE_OUT_QUINT, SPRING_SNAPPY } from "@/lib/motion";

type AuthMode = "login" | "register";
type SampleTariff = "punta" | "valle";

const VALLE_PRICE_PER_KWH = 0.1;
const LOGIN_SAMPLE_APPLIANCE = getApplianceById("horno") ?? APPLIANCES[0];
const LOGIN_SAMPLE_ACTIVE_HOURS = Math.max(
  0,
  Math.min(24, LOGIN_SAMPLE_APPLIANCE.recommendedDailyHours)
);
// Mes exacto de 30 días: 2.000 W × 0,5 h/día × 30 días = 30 kWh/mes
const LOGIN_SAMPLE_MONTHLY_KWH =
  ((LOGIN_SAMPLE_APPLIANCE.avgWatts * LOGIN_SAMPLE_ACTIVE_HOURS) / 1000) * 30;

function formatEurSimple(val: number) {
  return `${new Intl.NumberFormat("es-ES", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val)} €`;
}

export function AuthScreen() {
  const {
    loginWithEmail,
    registerWithEmail,
    resetPassword,
    loginWithGoogle,
    enterAsGuest,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>("login");
  const [sampleTariff, setSampleTariff] = useState<SampleTariff>("punta");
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

  function computeRestingGlow(
    nextEmail: string,
    nextPassword: string,
    nextName: string,
    activeMode: AuthMode
  ) {
    const totalLength =
      nextEmail.trim().length +
      nextPassword.length +
      (activeMode === "register" ? nextName.trim().length : 0);
    return totalLength > 0 ? Math.min(0.45, 0.2 + totalLength / 40) : 0;
  }

  function updateBulbActivity(
    nextEmail: string,
    nextPassword: string,
    nextName: string,
    activeMode: AuthMode = mode
  ) {
    const totalLength =
      nextEmail.trim().length +
      nextPassword.length +
      (activeMode === "register" ? nextName.trim().length : 0);

    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }

    if (totalLength === 0) {
      setBulbIntensity(0);
      return;
    }

    const progressive = Math.min(1, 0.28 + totalLength / 15);
    setBulbIntensity(progressive);

    idleTimerRef.current = window.setTimeout(() => {
      setBulbIntensity(
        computeRestingGlow(nextEmail, nextPassword, nextName, activeMode)
      );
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
    setBulbIntensity(computeRestingGlow(email, password, name, nextMode));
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
  const sampleTariffRate =
    sampleTariff === "punta" ? DEFAULT_PRICE_PER_KWH : VALLE_PRICE_PER_KWH;
  const sampleMonthlyCost = LOGIN_SAMPLE_MONTHLY_KWH * sampleTariffRate;
  const sampleYearlyCost = sampleMonthlyCost * 12;

  return (
    <div className="pool-water-bg flex min-h-screen w-full items-center justify-center overflow-x-clip px-4 py-8 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT_QUINT }}
        className="mx-auto grid w-full max-w-5xl grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10"
      >
        {/* Columna izquierda: Propuesta de valor de alto contraste sobre agua pixelada + tarjeta de llamas */}
        <section
          aria-label="Qué es WattCHome"
          className="flex flex-col space-y-5 lg:col-span-6"
        >
          <div className="rounded-2xl border border-[#BAE6FD]/30 bg-[#051C47]/78 p-6 text-white shadow-[0_20px_48px_-14px_rgba(3,15,44,0.58)] backdrop-blur-md sm:p-7">
            <div className="inline-flex items-center gap-2.5">
              <BrandGlyph variant="dark" className="h-6 w-6 shrink-0" />
              <BrandMark variant="dark" className="text-2xl" />
            </div>

            <h1 className="font-display mt-5 text-balance text-3xl font-semibold leading-[1.06] tracking-[-0.03em] text-white sm:text-[40px]">
              Descubre qué aparatos disparan tu factura de luz
            </h1>

            <p className="mt-3.5 max-w-lg text-[15px] leading-relaxed text-[#DCEEFF] sm:text-base">
              Calcula en segundos cuánto consume cada electrodoméstico en
              España, detecta el gasto en stand-by y compáralo con tus recibos
              reales sin sensores ni instalaciones.
            </p>

            <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#BAE6FD]/20 pt-4 text-sm font-medium text-[#EFF6FF] sm:grid-cols-3">
              {[
                "30 aparatos listos",
                "Simulador en vivo",
                "Historial de facturas",
              ].map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <Check
                    className="h-4 w-4 shrink-0 text-[#6EE7B7]"
                    strokeWidth={2.2}
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5">
              <button
                type="button"
                onClick={enterAsGuest}
                className="press-tactile inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/80 bg-white px-5 py-2.5 text-sm font-semibold text-[#07193B] shadow-[0_10px_24px_-10px_rgba(3,15,44,0.45)] hover:bg-[#EFF6FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FDE047] sm:w-auto"
              >
                <span>Probar sin registrarme (Modo Invitado)</span>
                <ArrowRight
                  className="h-4 w-4 text-[#1E56A0]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Recibo arrancado de lectura de contador: papel crema #FFFDF8, -1°, borde punteado y sello ⚡ */}
          <div className="relative -rotate-1 overflow-hidden rounded-t-[14px] border border-b-0 border-[#12201A]/20 bg-[#FFFDF8] text-[#0E1C16] shadow-[0_14px_28px_-14px_rgba(3,15,44,0.58)]">
            <div className="p-5">
            {/* Sello de rayo pixel amarillo en esquina superior derecha */}
            <div
              aria-hidden="true"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#07142E]/20 bg-[#07142E]"
            >
              <PixelBoltGlyph className="h-4 w-3.5" />
            </div>

            {/* Nivel 1: Título humano y específico */}
            <p className="font-display pr-12 text-base font-bold tracking-[-0.02em] text-[#0E1C16]">
              El horno de casa
            </p>

            {/* Nivel 2: Único número protagonista */}
            <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2 text-lg font-semibold leading-snug text-[#0E1C16] sm:text-xl">
              <span>media hora al día →</span>
              <span className="font-mono text-2xl font-bold tracking-[-0.03em] tabular-nums text-[#0B6E5B] sm:text-[26px]">
                <AnimatedNumber
                  value={sampleMonthlyCost}
                  formatter={(v) => `${formatEurSimple(v)}/mes`}
                />
              </span>
            </p>

            {/* Nivel 3: Nota al pie en mono pequeño + interruptor discreto punta/valle */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#12201A]/12 pt-2.5">
              <p className="font-mono text-[11px] leading-relaxed tabular-nums text-[#465950]">
                {formatWatts(LOGIN_SAMPLE_APPLIANCE.avgWatts)} ·{" "}
                {Math.round(LOGIN_SAMPLE_MONTHLY_KWH)} kWh/mes · a{" "}
                {formatPricePerKwh(sampleTariffRate)} ·{" "}
                {formatEurSimple(sampleYearlyCost)} al año
              </p>

              <button
                type="button"
                role="switch"
                aria-checked={sampleTariff === "valle"}
                aria-label="Cambiar entre tarifa punta y valle en el ejemplo"
                onClick={() =>
                  setSampleTariff((prev) =>
                    prev === "punta" ? "valle" : "punta"
                  )
                }
                className="inline-flex min-h-[30px] shrink-0 cursor-pointer items-center gap-2 font-mono text-[11px] text-[#3F5249] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B]"
              >
                <span
                  className={
                    sampleTariff === "punta"
                      ? "font-semibold text-[#0E1C16]"
                      : "text-[#5A6D64]"
                  }
                >
                  punta
                </span>
                <span
                  className={`flex h-4 w-8 items-center rounded-full border border-[#12201A]/20 p-0.5 transition-colors duration-150 ${
                    sampleTariff === "valle"
                      ? "justify-end bg-[#0B6E5B]"
                      : "justify-start bg-[#EAE4D7]"
                  }`}
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFFDF8] shadow-xs" />
                </span>
                <span
                  className={
                    sampleTariff === "valle"
                      ? "font-semibold text-[#0B6E5B]"
                      : "text-[#5A6D64]"
                  }
                >
                  valle
                </span>
              </button>
            </div>
            </div>
            <div
              aria-hidden="true"
              className="h-0 w-full border-b-2 border-dashed border-[#12201A]/40"
            />
          </div>
        </section>

        {/* Columna derecha: Consola de acceso con bombilla pixel-art */}
        <section
          aria-label="Acceso a WattCHome"
          className="w-full rounded-2xl border border-white/75 bg-[#FCFDFE]/95 p-6 shadow-[0_24px_60px_-14px_rgba(3,15,44,0.52)] backdrop-blur-md sm:p-8 lg:col-span-6"
        >
          <InteractiveBulb
            intensity={bulbIntensity}
            shortCircuitKey={shortCircuitKey}
          />

          <div className="mt-4 text-center">
            <h2 className="font-display text-xl font-semibold tracking-[-0.02em] text-[#0E1C16]">
              {mode === "login"
                ? "Accede a tu hogar"
                : "Crea tu cuenta gratuita"}
            </h2>
            <p className="mt-1 text-sm text-[#3F5249]">
              {mode === "login"
                ? "Consulta tus aparatos y facturas desde cualquier dispositivo"
                : "Guarda tus estimaciones y seguimiento mensual en la nube"}
            </p>
          </div>

          {/* Selector Iniciar sesión / Crear cuenta con indicador compartido layoutId */}
          <LayoutGroup id="auth-mode-tabs">
            <div
              role="tablist"
              aria-label="Modo de acceso"
              className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-[#E3E8DF] p-1"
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
                    className={`relative min-h-[42px] cursor-pointer rounded-lg px-3 py-2 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] ${
                      active
                        ? "font-semibold text-[#0E1C16]"
                        : "font-medium text-[#3F5249] hover:text-[#0E1C16]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="auth-mode-pill"
                        transition={SPRING_SNAPPY}
                        style={{ borderRadius: 8 }}
                        className="absolute inset-0 bg-[#FCFDFB] shadow-[0_1px_2px_rgba(11,26,21,0.08)] ring-1 ring-[#0E1C16]/8"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <AnimatedHeight isOpen={mode === "register"}>
              <div className="pb-1">
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-sm font-medium text-[#0E1C16]"
                >
                  Nombre del hogar o usuario
                </label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  tabIndex={mode === "register" ? 0 : -1}
                  value={name}
                  onChange={(e) => {
                    const val = e.target.value;
                    setName(val);
                    updateBulbActivity(email, password, val);
                  }}
                  placeholder="Casa de Laura"
                  className="h-11 w-full rounded-xl border border-[#0E1C16]/16 bg-white px-3.5 text-sm text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:ring-2 focus:ring-[#0B6E5B]/20"
                />
              </div>
            </AnimatedHeight>

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1.5 block text-sm font-medium text-[#0E1C16]"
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
                className="h-11 w-full rounded-xl border border-[#0E1C16]/16 bg-white px-3.5 text-sm text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:ring-2 focus:ring-[#0B6E5B]/20"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label
                  htmlFor="auth-password"
                  className="block text-sm font-medium text-[#0E1C16]"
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
                    className="-my-2 inline-flex min-h-[44px] cursor-pointer items-center px-1 text-xs font-semibold text-[#0B6E5B] underline-offset-4 transition-colors duration-150 hover:text-[#085747] hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                ) : (
                  <span className="text-xs text-[#5A6D64]">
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
                  className="h-11 w-full rounded-xl border border-[#0E1C16]/16 bg-white pl-3.5 pr-16 text-sm text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:ring-2 focus:ring-[#0B6E5B]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex min-h-[36px] cursor-pointer items-center rounded-lg px-2.5 text-xs font-semibold text-[#3F5249] transition-colors duration-150 hover:bg-[#E3E8DF] hover:text-[#0E1C16]"
                >
                  {showPassword ? "Ocultar" : "Ver"}
                </button>
              </div>
            </div>

            {/* Recuperación inline con altura fluida */}
            <AnimatedHeight isOpen={mode === "login" && resetPanelOpen}>
              <div className="rounded-xl border border-[#0E1C16]/10 bg-[#EFF2EC] p-4 text-xs">
                <p className="text-[#3F5249]">
                  Te enviaremos un enlace seguro a tu correo para definir una
                  nueva contraseña.
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => void handlePasswordReset()}
                    className="press-tactile h-10 cursor-pointer rounded-lg bg-[#0E1C16] px-3.5 text-xs font-semibold text-white hover:bg-[#193026] disabled:opacity-50"
                  >
                    {resetSending ? "Enviando enlace…" : "Enviar enlace"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetPanelOpen(false)}
                    className="h-10 cursor-pointer rounded-lg px-3 text-xs font-medium text-[#3F5249] hover:text-[#0E1C16]"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </AnimatedHeight>

            {resetSuccessMessage && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-xl border border-[#117A4B]/25 bg-[#117A4B]/8 px-3.5 py-3 text-xs text-[#117A4B]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0"
                  strokeWidth={2}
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
                  exit={{
                    opacity: 0,
                    y: -4,
                    transition: { duration: 0.14, ease: EASE_EXIT },
                  }}
                  transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
                  className="flex items-start gap-2.5 rounded-xl border border-[#C93B2B]/25 bg-[#C93B2B]/8 px-3.5 py-3 text-xs text-[#C93B2B]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="space-y-1">
                    {errorCode && (
                      <span className="inline-block font-mono text-[11px] text-[#991B1B]">
                        {errorCode}
                      </span>
                    )}
                    <p className="leading-relaxed text-[#0E1C16]">
                      {errorMessage}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button
              type="submit"
              disabled={busy}
              className="press-tactile flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0B6E5B] px-5 text-sm font-semibold text-white hover:bg-[#085747] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#E3E8DF] disabled:text-[#5A6D64]"
            >
              {submitting
                ? "Conectando…"
                : mode === "login"
                  ? "Entrar en WattCHome"
                  : "Crear cuenta gratis"}
            </button>
          </form>

          {/* Separador */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-[#0E1C16]/10" />
            <span className="text-xs text-[#5A6D64]">o continúa con</span>
            <span className="h-px flex-1 bg-[#0E1C16]/10" />
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleAuth}
            className="press-tactile flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl border border-[#0E1C16]/16 bg-white px-4 text-sm font-semibold text-[#0E1C16] hover:bg-[#EFF2EC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B6E5B] disabled:cursor-not-allowed disabled:opacity-50"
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
              {googleSubmitting ? "Abriendo Google…" : "Continuar con Google"}
            </span>
          </button>

          <p className="mt-4 text-center text-[11px] text-[#5A6D64]">
            Al continuar aceptas los{" "}
            <Link
              href="/terminos"
              className="font-medium text-[#0B6E5B] underline-offset-4 hover:underline"
            >
              Términos
            </Link>{" "}
            y la{" "}
            <Link
              href="/privacidad"
              className="font-medium text-[#0B6E5B] underline-offset-4 hover:underline"
            >
              Privacidad
            </Link>
            .
          </p>
        </section>
      </motion.div>
    </div>
  );
}
