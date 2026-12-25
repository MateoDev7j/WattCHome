"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "@/components/BrandMark";
import { InteractiveBulb } from "@/components/auth/InteractiveBulb";
import { PixelLightningBackdrop } from "@/components/auth/PixelLightningMarquee";
import { formatFirebaseAuthError, useAuth } from "@/context/AuthContext";

type AuthMode = "login" | "register";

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
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [isPopupBlocked, setIsPopupBlocked] = useState(false);

  // Control de encendido progresivo y apagado suave de la bombilla pixel-art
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

    const progressive = Math.min(1, 0.22 + totalLength / 16);
    setBulbIntensity(progressive);

    idleTimerRef.current = window.setTimeout(() => {
      setBulbIntensity(0);
    }, 1500);
  }

  function triggerShortCircuit(
    message: string,
    code: string | null = null,
    popupBlocked = false
  ) {
    setErrorMessage(message);
    setErrorCode(code);
    setIsPopupBlocked(popupBlocked);
    setBulbIntensity(0);
    setShortCircuitKey((prev) => prev + 1);
  }

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage(null);
    setErrorCode(null);
    setIsPopupBlocked(false);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage(null);
    setErrorCode(null);
    setIsPopupBlocked(false);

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
      const details = formatFirebaseAuthError(error);
      triggerShortCircuit(details.message, details.code, details.isPopupBlocked);
    } finally {
      setSubmitting(false);
    }
  }

  function handleGoogleAuth() {
    if (submitting || googleSubmitting) return;
    // Ejecutamos signInWithPopup inmediatamente dentro del evento onClick sin esperas previas
    const authPromise = loginWithGoogle();
    setErrorMessage(null);
    setErrorCode(null);
    setIsPopupBlocked(false);
    setGoogleSubmitting(true);

    authPromise
      .catch((error: unknown) => {
        const details = formatFirebaseAuthError(error);
        triggerShortCircuit(
          details.message,
          details.code,
          details.isPopupBlocked
        );
      })
      .finally(() => {
        setGoogleSubmitting(false);
      });
  }

  const busy = submitting || googleSubmitting;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
      {/* Fondo completo de 17 filas alternas de rayos pixel-art */}
      <PixelLightningBackdrop />

      {/* Tarjeta limpia con desenfoque suave sobre los rayos para 100 % legibilidad */}
      <motion.section
        aria-label="Acceso a WattCHome"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-[#0A192F]/14 bg-white/88 px-6 py-7 shadow-[0_24px_60px_-15px_rgba(10,25,47,0.22)] backdrop-blur-md sm:px-8 sm:py-8"
      >
        {/* Cabecera con bombilla pixel-art interactiva y marca WattCHome */}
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
          className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl bg-[#FFFAF0]/95 p-1.5 ring-1 ring-[#0A192F]/10"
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
                  active
                    ? "text-white"
                    : "text-[#0A192F]/75 hover:text-[#0A192F]"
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
                  className="w-full rounded-2xl border border-[#0A192F]/15 bg-white px-4 py-3 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD]"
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
              className="w-full rounded-2xl border border-[#0A192F]/15 bg-white px-4 py-3 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD]"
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
                className="w-full rounded-2xl border border-[#0A192F]/15 bg-white py-3 pl-4 pr-16 text-sm font-medium text-[#0A192F] placeholder:text-[#475569]/70 outline-none transition-colors focus:border-[#0000CD]"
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

          {/* Banner de error con sacudida en cortocircuito y código exacto de Firebase */}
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
                className="flex flex-col gap-2 rounded-2xl border border-[#FF2D20]/30 bg-[#FF2D20]/10 px-3.5 py-3 text-xs font-bold text-[#B91C1C]"
              >
                <div className="flex items-start gap-2">
                  <span
                    className="mt-0.5 shrink-0 text-[#FF2D20]"
                    aria-hidden="true"
                  >
                    ⚡
                  </span>
                  <div className="space-y-1">
                    {errorCode && (
                      <span className="inline-block rounded-lg bg-[#FF2D20]/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-[#991B1B]">
                        {errorCode}
                      </span>
                    )}
                    <p className="leading-relaxed">{errorMessage}</p>
                  </div>
                </div>

                {isPopupBlocked && (
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    className="self-start cursor-pointer rounded-xl bg-[#FFD700] px-3 py-1.5 text-[11px] font-extrabold text-[#0A192F] shadow-2xs transition-transform hover:scale-[1.02] hover:brightness-95"
                  >
                    Reintentar con Google
                  </button>
                )}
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
          onClick={handleGoogleAuth}
          className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[#0A192F]/14 bg-white px-4 py-3 text-sm font-bold text-[#0A192F] shadow-2xs transition-colors hover:bg-[#FFFAF0] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-4.5 w-4.5 shrink-0"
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
        </motion.button>
      </motion.section>
    </div>
  );
}
