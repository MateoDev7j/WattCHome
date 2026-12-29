"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { BrandGlyph, BrandMark } from "@/components/BrandMark";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { GuestPromptModal } from "@/components/auth/GuestPromptModal";
import { FirstTrialView } from "@/components/trial/FirstTrialView";
import { useAuth } from "@/context/AuthContext";
import {
  SimulateTransitionProvider,
  useSimulateTransition,
} from "@/context/SimulateTransitionContext";
import { EASE_EXIT, EASE_OUT_QUINT } from "@/lib/motion";

function ShellMainContent({ children }: { children: ReactNode }) {
  const { instantTrialApplianceId } = useSimulateTransition();

  return (
    <main className="w-full flex-1">
      {instantTrialApplianceId ? (
        <Suspense fallback={null}>
          <FirstTrialView preloadedApplianceId={instantTrialApplianceId} />
        </Suspense>
      ) : (
        children
      )}
    </main>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, isGuest, loading } = useAuth();
  const pathname = usePathname();
  const isPublicLegalRoute =
    pathname === "/privacidad" || pathname === "/terminos";
  const canAccessApp = Boolean(user) || isGuest;

  if (isPublicLegalRoute) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col overflow-x-clip bg-[#F3EFE6]">
          <main className="w-full flex-1">{children}</main>
          <Footer />
        </div>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="auth-loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.14, ease: EASE_EXIT } }}
            transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
            className="flex min-h-screen flex-col items-center justify-center gap-3.5 bg-[#F3EFE6] px-4"
          >
            <div className="flex items-center gap-2.5">
              <BrandGlyph className="h-6 w-6" />
              <BrandMark className="text-xl" />
            </div>
            <div className="h-1 w-28 overflow-hidden rounded-full bg-[#DDD6C7]">
              <motion.div
                className="h-full w-1/2 rounded-full bg-[#0B6E5B]"
                animate={{ x: ["-100%", "220%"] }}
                transition={{
                  repeat: Infinity,
                  duration: 1.15,
                  ease: EASE_OUT_QUINT,
                }}
              />
            </div>
            <p className="font-mono text-xs text-[#5A6D64]">
              Comprobando sesión…
            </p>
          </motion.div>
        ) : !canAccessApp ? (
          <motion.div
            key="auth-screen"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: -6,
              transition: { duration: 0.18, ease: EASE_EXIT },
            }}
            transition={{ duration: 0.28, ease: EASE_OUT_QUINT }}
          >
            <AuthScreen />
          </motion.div>
        ) : (
          <motion.div
            key="app-authenticated"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{
              opacity: 0,
              y: -6,
              transition: { duration: 0.18, ease: EASE_EXIT },
            }}
            transition={{ duration: 0.28, ease: EASE_OUT_QUINT }}
            className="flex min-h-screen flex-col overflow-x-clip bg-[#F3EFE6]"
          >
            <SimulateTransitionProvider>
              <Header />
              <ShellMainContent>{children}</ShellMainContent>
              <Footer />
              <GuestPromptModal />
            </SimulateTransitionProvider>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
