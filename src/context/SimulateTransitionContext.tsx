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
import { getApplianceById, type ApplianceIconId } from "@/data/appliances";

interface FallbackCardState {
  applianceId: ApplianceIconId;
  name: string;
  imageUrl: string;
  from: { left: number; top: number; width: number; height: number };
  to: { left: number; top: number; width: number; height: number };
}

interface SimulateTransitionContextValue {
  isSimulating: boolean;
  sharedCardVtActive: boolean;
  instantTrialApplianceId: ApplianceIconId | null;
  fallbackFadeIn: boolean;
  highlightedApplianceId: ApplianceIconId | null;
  highlightToken: number;
  clearInstantTrial: () => void;
  triggerSimulateTransition: (
    applianceId: ApplianceIconId,
    sourceCardEl: HTMLElement | null
  ) => void;
}

const SimulateTransitionContext =
  createContext<SimulateTransitionContextValue | null>(null);

export function SimulateTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [isSimulating, setIsSimulating] = useState(false);
  const [sharedCardVtActive, setSharedCardVtActive] = useState(false);
  const [instantTrialApplianceId, setInstantTrialApplianceId] =
    useState<ApplianceIconId | null>(null);
  const [fallbackCard, setFallbackCard] = useState<FallbackCardState | null>(
    null
  );
  const [fallbackFadeIn, setFallbackFadeIn] = useState(false);
  const [highlightedApplianceId, setHighlightedApplianceId] =
    useState<ApplianceIconId | null>(null);
  const [highlightToken, setHighlightToken] = useState(0);

  const activeTransitionRef = useRef<ViewTransition | null>(null);
  const activeSourceElRef = useRef<HTMLElement | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  // Al completarse la navegación real a /primera-prueba soltamos el render instantáneo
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
        activeSourceElRef.current.style.viewTransitionName = "";
        activeSourceElRef.current = null;
      }
      document.documentElement.removeAttribute("data-vt-mode");
    };
  }, []);

  const clearInstantTrial = useCallback(() => {
    setInstantTrialApplianceId(null);
    setSharedCardVtActive(false);
    setIsSimulating(false);
  }, []);

  const triggerSimulateTransition = useCallback(
    (applianceId: ApplianceIconId, sourceCardEl: HTMLElement | null) => {
      const targetUrl = `/primera-prueba?aparato=${encodeURIComponent(applianceId)}`;

      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const supportsNativeVT =
        typeof document !== "undefined" &&
        typeof document.startViewTransition === "function";

      // Cancelar de forma segura cualquier transición previa en vuelo
      if (activeTransitionRef.current) {
        try {
          activeTransitionRef.current.skipTransition();
        } catch {
          // Ignorar si ya había finalizado
        }
        activeTransitionRef.current = null;
      }
      if (activeSourceElRef.current) {
        activeSourceElRef.current.style.viewTransitionName = "";
        activeSourceElRef.current = null;
      }

      // Modo reducido: fundido simple de 150ms
      if (prefersReducedMotion) {
        setHighlightedApplianceId(applianceId);
        setHighlightToken((t) => t + 1);
        highlightTimerRef.current = window.setTimeout(() => {
          setHighlightedApplianceId(null);
        }, 1200);

        if (supportsNativeVT) {
          const root = document.documentElement;
          root.setAttribute("data-vt-mode", "reduced-fade");
          try {
            const transition = document.startViewTransition(() => {
              flushSync(() => {
                setInstantTrialApplianceId(applianceId);
              });
              window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
            });
            activeTransitionRef.current = transition;
            router.push(targetUrl);
            transition.ready.catch(() => {});
            transition.updateCallbackDone.catch(() => {});
            transition.finished
              .catch(() => {})
              .finally(() => {
                if (activeTransitionRef.current === transition) {
                  activeTransitionRef.current = null;
                  root.removeAttribute("data-vt-mode");
                }
              });
            return;
          } catch {
            root.removeAttribute("data-vt-mode");
          }
        }

        router.push(targetUrl);
        return;
      }

      if (supportsNativeVT) {
        const root = document.documentElement;
        root.setAttribute("data-vt-mode", "simulate-to-trial");

        // Asignamos view-transition-name a la tarjeta/imagen del electrodoméstico pulsado
        if (sourceCardEl) {
          activeSourceElRef.current = sourceCardEl;
          sourceCardEl.style.viewTransitionName = "simulate-appliance-card";
          void sourceCardEl.offsetWidth;
        }

        try {
          const transition = document.startViewTransition(() => {
            if (sourceCardEl) {
              sourceCardEl.style.viewTransitionName = "";
            }
            activeSourceElRef.current = null;

            flushSync(() => {
              setIsSimulating(true);
              setSharedCardVtActive(true);
              setInstantTrialApplianceId(applianceId);
              setHighlightedApplianceId(applianceId);
              setHighlightToken((t) => t + 1);
            });

            window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
          });

          activeTransitionRef.current = transition;
          router.push(targetUrl);

          transition.ready.catch(() => {});
          transition.updateCallbackDone.catch(() => {});
          transition.finished
            .catch(() => {})
            .finally(() => {
              if (activeTransitionRef.current === transition) {
                activeTransitionRef.current = null;
                root.removeAttribute("data-vt-mode");
                setSharedCardVtActive(false);
                setIsSimulating(false);
              }
            });

          highlightTimerRef.current = window.setTimeout(() => {
            setHighlightedApplianceId(null);
          }, 1600);
        } catch {
          root.removeAttribute("data-vt-mode");
          if (sourceCardEl) {
            sourceCardEl.style.viewTransitionName = "";
          }
          activeSourceElRef.current = null;
          setSharedCardVtActive(false);
          setIsSimulating(false);
          setInstantTrialApplianceId(null);
          router.push(targetUrl);
        }
        return;
      }

      // Fallback con motion/react (650ms cubic-bezier) si el navegador no soporta View Transitions
      const appliance = getApplianceById(applianceId);
      const fromRect = sourceCardEl
        ? sourceCardEl.getBoundingClientRect()
        : {
            left: window.innerWidth / 2 - 120,
            top: window.innerHeight / 2 - 90,
            width: 240,
            height: 180,
          };

      const targetWidth = Math.min(window.innerWidth - 32, 540);
      const targetLeft =
        window.innerWidth >= 1024
          ? Math.max(24, (window.innerWidth - 1152) / 2 + 32)
          : 16;

      setIsSimulating(true);
      setFallbackFadeIn(true);
      setInstantTrialApplianceId(applianceId);
      setHighlightedApplianceId(applianceId);
      setHighlightToken((t) => t + 1);

      if (appliance) {
        setFallbackCard({
          applianceId,
          name: appliance.name,
          imageUrl: appliance.imageUrl,
          from: {
            left: fromRect.left,
            top: fromRect.top,
            width: fromRect.width,
            height: fromRect.height,
          },
          to: {
            left: targetLeft,
            top: 260,
            width: targetWidth,
            height: 150,
          },
        });
      }

      router.push(targetUrl);
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });

      window.setTimeout(() => {
        setFallbackCard(null);
        setIsSimulating(false);
      }, 650);

      window.setTimeout(() => {
        setFallbackFadeIn(false);
      }, 450);

      highlightTimerRef.current = window.setTimeout(() => {
        setHighlightedApplianceId(null);
      }, 1600);
    },
    [router]
  );

  const value = useMemo<SimulateTransitionContextValue>(
    () => ({
      isSimulating,
      sharedCardVtActive,
      instantTrialApplianceId,
      fallbackFadeIn,
      highlightedApplianceId,
      highlightToken,
      clearInstantTrial,
      triggerSimulateTransition,
    }),
    [
      isSimulating,
      sharedCardVtActive,
      instantTrialApplianceId,
      fallbackFadeIn,
      highlightedApplianceId,
      highlightToken,
      clearInstantTrial,
      triggerSimulateTransition,
    ]
  );

  return (
    <SimulateTransitionContext.Provider value={value}>
      {children}

      {/* Tarjeta flotante de continuidad espacial (fallback sin View Transitions API) */}
      <AnimatePresence>
        {fallbackCard && (
          <motion.div
            key="simulate-fallback-card"
            aria-hidden="true"
            initial={{
              left: fallbackCard.from.left,
              top: fallbackCard.from.top,
              width: fallbackCard.from.width,
              height: fallbackCard.from.height,
              opacity: 0.96,
              borderRadius: 16,
            }}
            animate={{
              left: fallbackCard.to.left,
              top: fallbackCard.to.top,
              width: fallbackCard.to.width,
              height: fallbackCard.to.height,
              opacity: [0.96, 1, 0],
              borderRadius: 16,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.58, ease: [0.23, 1, 0.32, 1] }}
            className="pointer-events-none fixed z-[100] overflow-hidden border border-[#0B6E5B] bg-[#FCFDFB] shadow-[var(--shadow-float)]"
          >
            <div className="flex h-full items-center gap-3 p-3">
              {fallbackCard.imageUrl && (
                <img
                  src={fallbackCard.imageUrl}
                  alt=""
                  className="h-full w-24 shrink-0 rounded-lg object-cover"
                />
              )}
              <span className="truncate text-sm font-semibold text-[#0E1C16]">
                {fallbackCard.name}
              </span>
            </div>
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
