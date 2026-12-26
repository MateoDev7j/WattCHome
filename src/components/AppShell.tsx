"use client";

import { Suspense, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "@/components/BrandMark";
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

function ShellMainContent({ children }: { children: ReactNode }) {
  const { instantTrialApplianceId } = useSimulateTransition();

  return (
    <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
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
  const canAccessApp = Boolean(user) || isGuest;

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="auth-loading"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="relative z-10 flex min-h-screen flex-col items-center justify-center gap-4 px-4"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0000CD] text-white shadow-[var(--shadow-apple)]">
            <motion.svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-7 w-7"
              animate={{ scale: [1, 1.12, 1], opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              aria-hidden="true"
            >
              <path
                d="M13 3 6.5 13H12l-1 8 6.5-10H12l1-8Z"
                fill="#FFD700"
              />
            </motion.svg>
          </div>
          <BrandMark className="text-xl" />
          <p className="text-xs font-semibold text-[#475569]">
            Verificando sesión...
          </p>
        </motion.div>
      ) : !canAccessApp ? (
        <motion.div
          key="auth-screen"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16, scale: 0.98 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthScreen />
        </motion.div>
      ) : (
        <motion.div
          key="app-authenticated"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex min-h-screen flex-col overflow-x-clip"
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
  );
}
