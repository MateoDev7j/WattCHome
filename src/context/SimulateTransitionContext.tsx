"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import type { ApplianceIconId } from "@/data/appliances";

interface FallbackBubbleState {
  from: { left: number; top: number; width: number; height: number };
  to: { left: number; top: number; width: number; height: number };
  labelFrom: string;
  labelTo: string;
}

interface WaveOrigin {
  x: number;
  y: number;
  maxRadius: number;
}

interface SimulateTransitionContextValue {
  isSimulating: boolean;
  targetTrialVtActive: boolean;
  isDesktopViewport: boolean;
  instantTrialApplianceId: ApplianceIconId | null;
  fallbackWaveOrigin: WaveOrigin | null;
  highlightedApplianceId: ApplianceIconId | null;
  clearInstantTrial: () => void;
  triggerSimulateTransition: (
    applianceId: ApplianceIconId,
    sourceEl: HTMLElement | null
  ) => void;
}

const SimulateTransitionContext =
  createContext<SimulateTransitionContextValue | null>(null);

function measureTrialTarget(): {
  rect: { left: number; top: number; width: number; height: number };
  originX: number;
  originY: number;
  maxRadius: number;
  isDesktop: boolean;
} {
  const isDesktop =
    typeof window !== "undefined" &&
    window.matchMedia("(min-width: 768px)").matches;

  const desktopEl = document.querySelector<HTMLElement>(
    '[data-nav-trial="desktop"]'
  );
  const mobileEl = document.querySelector<HTMLElement>(
    '[data-nav-trial="mobile"]'
  );

  const candidate =
    isDesktop && desktopEl && desktopEl.getBoundingClientRect().width > 0
      ? desktopEl
      : mobileEl && mobileEl.getBoundingClientRect().width > 0
        ? mobileEl
        : null;

  if (candidate) {
    const r = candidate.getBoundingClientRect();
    const originX = r.left + r.width / 2;
    const originY = r.top + r.height / 2;
    const maxRadius = Math.hypot(
      Math.max(originX, window.innerWidth - originX),
      Math.max(originY, window.innerHeight - originY)
    );
    return {
      rect: { left: r.left, top: r.top, width: r.width, height: r.height },
      originX,
      originY,
      maxRadius,
      isDesktop,
    };
  }

  const originX = window.innerWidth / 2;
  const originY = 36;
  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY)
  );
  return {
    rect: { left: originX - 88, top: 18, width: 176, height: 36 },
    originX,
    originY,
    maxRadius,
    isDesktop,
  };
}

export function SimulateTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [isSimulating, setIsSimulating] = useState(false);
  const [targetTrialVtActive, setTargetTrialVtActive] = useState(false);
  const [isDesktopViewport, setIsDesktopViewport] = useState(true);
  const [instantTrialApplianceId, setInstantTrialApplianceId] =
    useState<ApplianceIconId | null>(null);
  const [fallbackBubble, setFallbackBubble] =
    useState<FallbackBubbleState | null>(null);
  const [fallbackWaveOrigin, setFallbackWaveOrigin] =
    useState<WaveOrigin | null>(null);
  const [highlightedApplianceId, setHighlightedApplianceId] =
    useState<ApplianceIconId | null>(null);

  const activeTransitionRef = useRef<ViewTransition | null>(null);
  const activeSourceElRef = useRef<HTMLElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktopViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Una vez Next.js completa la navegación real a /primera-prueba, soltamos el render instantáneo
  useEffect(() => {
    if (pathname === "/primera-prueba" && instantTrialApplianceId !== null) {
      setInstantTrialApplianceId(null);
    }
  }, [pathname, instantTrialApplianceId]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      if (activeSourceElRef.current) {
        activeSourceElRef.current.classList.remove("vt-simulate-source-bubble");
        activeSourceElRef.current.style.viewTransitionName = "";
        activeSourceElRef.current = null;
      }
      document.documentElement.removeAttribute("data-vt-mode");
    };
  }, []);

  const clearInstantTrial = useCallback(() => {
    setInstantTrialApplianceId(null);
    setTargetTrialVtActive(false);
    setIsSimulating(false);
  }, []);

  const triggerSimulateTransition = useCallback(
    (applianceId: ApplianceIconId, sourceEl: HTMLElement | null) => {
      const targetUrl = `/primera-prueba?aparato=${encodeURIComponent(applianceId)}`;

      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
      setHighlightedApplianceId(applianceId);
      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedApplianceId(null);
      }, 2200);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (prefersReducedMotion || typeof document === "undefined") {
        router.push(targetUrl);
        return;
      }

      // Cancelar de forma segura cualquier transición previa en vuelo para evitar colisiones
      if (activeTransitionRef.current) {
        try {
          activeTransitionRef.current.skipTransition();
        } catch {
          // Ignorar si ya había finalizado
        }
        activeTransitionRef.current = null;
      }
      if (activeSourceElRef.current) {
        activeSourceElRef.current.classList.remove("vt-simulate-source-bubble");
        activeSourceElRef.current.style.viewTransitionName = "";
        activeSourceElRef.current = null;
      }

      const target = measureTrialTarget();

      // Garantizamos que el Header NO tenga view-transition-name antes de capturar el snapshot antiguo
      flushSync(() => {
        setIsDesktopViewport(target.isDesktop);
        setTargetTrialVtActive(false);
      });

      const supportsNativeVT = typeof document.startViewTransition === "function";

      if (supportsNativeVT) {
        const root = document.documentElement;
        root.style.setProperty("--vt-origin-x", `${target.originX}px`);
        root.style.setProperty("--vt-origin-y", `${target.originY}px`);
        root.style.setProperty("--vt-max-radius", `${target.maxRadius}px`);
        root.setAttribute("data-vt-mode", "simulate-to-trial");

        // Asignamos view-transition-name únicamente al botón "Simular" pulsado justo antes de iniciar
        if (sourceEl) {
          activeSourceElRef.current = sourceEl;
          sourceEl.classList.add("vt-simulate-source-bubble");
          sourceEl.style.viewTransitionName = "simulate-bubble";
          void sourceEl.offsetWidth;
        }

        try {
          // Actualización 100 % síncrona con flushSync: evita cualquier TimeoutError en React 19 / Next.js
          const transition = document.startViewTransition(() => {
            if (sourceEl) {
              sourceEl.style.viewTransitionName = "";
              sourceEl.classList.remove("vt-simulate-source-bubble");
            }
            activeSourceElRef.current = null;

            flushSync(() => {
              setIsSimulating(true);
              setTargetTrialVtActive(true);
              setInstantTrialApplianceId(applianceId);
            });

            window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
          });

          activeTransitionRef.current = transition;

          // Sincronizamos la URL real de Next.js fuera del callback bloqueante de View Transition
          router.push(targetUrl);

          // Capturamos silenciosamente ready, updateCallbackDone y finished para no generar errores en el overlay
          transition.ready.catch(() => {});
          transition.updateCallbackDone.catch(() => {});
          transition.finished
            .catch(() => {})
            .finally(() => {
              if (activeTransitionRef.current === transition) {
                activeTransitionRef.current = null;
                root.removeAttribute("data-vt-mode");
                setTargetTrialVtActive(false);
                setIsSimulating(false);
              }
            });
        } catch {
          root.removeAttribute("data-vt-mode");
          if (sourceEl) {
            sourceEl.classList.remove("vt-simulate-source-bubble");
            sourceEl.style.viewTransitionName = "";
          }
          activeSourceElRef.current = null;
          setTargetTrialVtActive(false);
          setIsSimulating(false);
          setInstantTrialApplianceId(null);
          router.push(targetUrl);
        }
        return;
      }

      // Fallback elegante con motion/react para navegadores sin View Transitions API
      const fromRect = sourceEl
        ? sourceEl.getBoundingClientRect()
        : {
            left: window.innerWidth / 2 - 48,
            top: window.innerHeight / 2 - 18,
            width: 96,
            height: 36,
          };

      setIsSimulating(true);
      setInstantTrialApplianceId(applianceId);
      setFallbackBubble({
        from: {
          left: fromRect.left,
          top: fromRect.top,
          width: Math.max(88, fromRect.width),
          height: Math.max(32, fromRect.height),
        },
        to: target.rect,
        labelFrom: "Simular",
        labelTo: "Haz tu primera prueba",
      });
      setFallbackWaveOrigin({
        x: target.originX,
        y: target.originY,
        maxRadius: target.maxRadius,
      });

      router.push(targetUrl);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

      window.setTimeout(() => {
        setFallbackBubble(null);
        setIsSimulating(false);
      }, 680);

      window.setTimeout(() => {
        setFallbackWaveOrigin(null);
      }, 820);
    },
    [router]
  );

  const value = useMemo<SimulateTransitionContextValue>(
    () => ({
      isSimulating,
      targetTrialVtActive,
      isDesktopViewport,
      instantTrialApplianceId,
      fallbackWaveOrigin,
      highlightedApplianceId,
      clearInstantTrial,
      triggerSimulateTransition,
    }),
    [
      isSimulating,
      targetTrialVtActive,
      isDesktopViewport,
      instantTrialApplianceId,
      fallbackWaveOrigin,
      highlightedApplianceId,
      clearInstantTrial,
      triggerSimulateTransition,
    ]
  );

  return (
    <SimulateTransitionContext.Provider value={value}>
      {children}

      {/* Burbuja dorada flotante (fallback cuando el navegador no soporta View Transitions) */}
      <AnimatePresence>
        {fallbackBubble && (
          <motion.div
            key="simulate-fallback-bubble"
            aria-hidden="true"
            initial={{
              left: fallbackBubble.from.left,
              top: fallbackBubble.from.top,
              width: fallbackBubble.from.width,
              height: fallbackBubble.from.height,
              scale: 1.08,
              borderRadius: 999,
              backgroundColor: "#FFD700",
              boxShadow: "0 12px 30px -4px rgba(255, 215, 0, 0.78)",
            }}
            animate={{
              left: fallbackBubble.to.left,
              top: fallbackBubble.to.top,
              width: fallbackBubble.to.width,
              height: fallbackBubble.to.height,
              scale: [1.08, 1.16, 1],
              borderRadius: 16,
              backgroundColor: ["#FFD700", "#FFE45E", "rgba(173,216,230,0.85)"],
              boxShadow: [
                "0 12px 30px -4px rgba(255, 215, 0, 0.78)",
                "0 16px 34px -6px rgba(255, 215, 0, 0.55)",
                "0 4px 12px -2px rgba(0, 0, 205, 0.25)",
              ],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed z-[100] flex items-center justify-center overflow-hidden px-3"
          >
            <motion.span
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              className="absolute whitespace-nowrap text-xs font-extrabold text-[#0A192F]"
            >
              {fallbackBubble.labelFrom}
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.34, delay: 0.2 }}
              className="whitespace-nowrap text-xs font-bold text-[#0000CD] sm:text-sm"
            >
              {fallbackBubble.labelTo}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </SimulateTransitionContext.Provider>
  );
}

export function useSimulateTransition(): SimulateTransitionContextValue {
  const ctx = useContext(SimulateTransitionContext);
  if (!ctx) {
    throw new Error(
      "useSimulateTransition debe usarse dentro de SimulateTransitionProvider."
    );
  }
  return ctx;
}
