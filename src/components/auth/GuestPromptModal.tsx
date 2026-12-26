"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "@/components/BrandMark";
import { formatFirebaseAuthError, useAuth } from "@/context/AuthContext";

/**
 * Modal limpio mostrado a usuarios en Modo Invitado cuando intentan guardar
 * electrodomésticos en Mi Hogar o registrar facturas en la nube.
 */
export function GuestPromptModal() {
  const {
    guestPromptReason,
    closeGuestPrompt,
    exitGuestMode,
    loginWithGoogle,
  } = useAuth();

  const [googleBusy, setGoogleBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!guestPromptReason) {
      setErrorMsg(null);
      setGoogleBusy(false);
      return;
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeGuestPrompt();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [guestPromptReason, closeGuestPrompt]);

  function handleGoogleContinue() {
    if (googleBusy) return;
    const authPromise = loginWithGoogle();
    setErrorMsg(null);
    setGoogleBusy(true);

    authPromise
      .then(() => {
        closeGuestPrompt();
      })
      .catch((error: unknown) => {
        const details = formatFirebaseAuthError(error);
        setErrorMsg(details.message);
      })
      .finally(() => {
        setGoogleBusy(false);
      });
  }

  return (
    <AnimatePresence>
      {guestPromptReason && (
        <motion.div
          key="guest-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={closeGuestPrompt}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A192F]/45 px-4 py-6 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guest-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-[#0A192F]/12 bg-white p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={closeGuestPrompt}
              aria-label="Cerrar aviso"
              className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-[#FFFAF0] text-[#475569] transition-colors hover:bg-[#ADD8E6]/40 hover:text-[#0A192F]"
            >
              ✕
            </button>

            <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
              Modo Invitado
            </span>

            <div className="mt-3">
              <BrandMark className="text-xl" />
            </div>

            <h2
              id="guest-modal-title"
              className="mt-2 text-xl font-extrabold tracking-tight text-[#0A192F]"
            >
              Guarda tu hogar gratis en la nube
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#475569]">
              {guestPromptReason}
            </p>

            {errorMsg && (
              <p
                role="alert"
                className="mt-3 rounded-2xl border border-[#FF2D20]/25 bg-[#FF2D20]/10 px-3.5 py-2.5 text-xs font-bold text-[#B91C1C]"
              >
                {errorMsg}
              </p>
            )}

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                disabled={googleBusy}
                onClick={handleGoogleContinue}
                className="flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-2xl border border-[#0A192F]/14 bg-white px-4 py-3 text-sm font-bold text-[#0A192F] shadow-2xs transition-colors hover:bg-[#FFFAF0] disabled:opacity-60"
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
                  {googleBusy ? "Abriendo Google..." : "Continuar con Google"}
                </span>
              </button>

              <button
                type="button"
                onClick={exitGuestMode}
                className="w-full cursor-pointer rounded-2xl bg-[#FFD700] px-4 py-3 text-sm font-extrabold text-[#0A192F] shadow-xs transition-all hover:brightness-95"
              >
                Crear cuenta gratis o iniciar sesión
              </button>

              <button
                type="button"
                onClick={closeGuestPrompt}
                className="w-full cursor-pointer rounded-2xl bg-[#FFFAF0] px-4 py-2.5 text-xs font-bold text-[#475569] transition-colors hover:bg-[#ADD8E6]/35 hover:text-[#0A192F]"
              >
                Seguir explorando como invitado
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
