"use client";

import { Suspense, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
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

function ShellMainContent({ children }: { children: ReactNode }) {
  const { instantTrialApplianceId } = useSimulateTransition();

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-8">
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
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#F7F6F2] px-4"
        >
          <div className="flex items-center gap-2.5">
            <BrandGlyph className="h-6 w-6" />
            <BrandMark className="text-xl" />
          </div>
          <p className="text-sm text-[#4E5563]">Comprobando sesión</p>
        </motion.div>
      ) : !canAccessApp ? (
        <motion.div
          key="auth-screen"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <AuthScreen />
        </motion.div>
      ) : (
        <motion.div
          key="app-authenticated"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="flex min-h-screen flex-col overflow-x-clip bg-[#F7F6F2]"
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
