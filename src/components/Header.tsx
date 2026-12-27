"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { BrandGlyph, BrandMark } from "@/components/BrandMark";
import { useAuth } from "@/context/AuthContext";
import { useSimulateTransition } from "@/context/SimulateTransitionContext";

const NAV_VIEWS = [
  { href: "/", label: "Inicio" },
  { href: "/catalogo", label: "Catálogo" },
  { href: "/primera-prueba", label: "Simulador" },
  { href: "/mi-hogar", label: "Mi Hogar" },
] as const;

export function Header() {
  const { isGuest, exitGuestMode, logout } = useAuth();
  const { instantTrialApplianceId, clearInstantTrial } =
    useSimulateTransition();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function isViewActive(href: string) {
    if (instantTrialApplianceId) {
      return href === "/primera-prueba";
    }
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#14181F]/8 bg-[#F7F6F2]/92 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        {/* Logotipo WattCHome plano con glifo monocromo y 3 tonos de marca */}
        <Link
          href="/"
          onClick={() => {
            clearInstantTrial();
            setMobileMenuOpen(false);
          }}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg px-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] sm:gap-2"
          aria-label="WattCHome Inicio"
        >
          <BrandGlyph className="h-5 w-5 shrink-0" />
          <BrandMark className="text-base sm:text-lg" />
        </Link>

        {/* Navegación principal (escritorio >= 1024px para evitar wrapping en tablet) */}
        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Navegación principal"
        >
          {NAV_VIEWS.map((item) => {
            const active = isViewActive(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={clearInstantTrial}
                aria-current={active ? "page" : undefined}
                className={`inline-flex h-9 items-center whitespace-nowrap rounded-lg px-3.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] ${
                  active
                    ? "bg-white font-medium text-[#1D4ED8] shadow-[var(--shadow-card)] ring-1 ring-[#14181F]/8"
                    : "font-normal text-[#4E5563] hover:bg-[#F0EEE8] hover:text-[#14181F]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <span
            aria-hidden="true"
            className="mx-2 h-4 w-px bg-[#14181F]/10"
          />

          {isGuest ? (
            <button
              type="button"
              onClick={exitGuestMode}
              className="inline-flex h-9 cursor-pointer items-center whitespace-nowrap rounded-lg bg-[#1D4ED8] px-3.5 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F6F2]"
            >
              Iniciar sesión
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex h-9 cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm font-normal text-[#4E5563] transition-colors duration-150 hover:bg-[#F0EEE8] hover:text-[#14181F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <LogOut
                className="h-4 w-4 text-[#636A78]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span>Salir</span>
            </button>
          )}
        </nav>

        {/* Accesos rápidos + menú en móvil y tablet (< 1024px) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
          <Link
            href="/primera-prueba"
            onClick={() => {
              clearInstantTrial();
              setMobileMenuOpen(false);
            }}
            aria-current={isViewActive("/primera-prueba") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2 text-xs transition-colors duration-150 sm:px-3 sm:text-sm ${
              isViewActive("/primera-prueba")
                ? "bg-white font-medium text-[#1D4ED8] ring-1 ring-[#14181F]/10"
                : "font-medium text-[#14181F] hover:bg-[#F0EEE8]"
            }`}
          >
            Simulador
          </Link>

          <Link
            href="/mi-hogar"
            onClick={() => {
              clearInstantTrial();
              setMobileMenuOpen(false);
            }}
            aria-current={isViewActive("/mi-hogar") ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center whitespace-nowrap rounded-lg px-2 text-xs transition-colors duration-150 sm:px-3 sm:text-sm ${
              isViewActive("/mi-hogar")
                ? "bg-white font-medium text-[#1D4ED8] ring-1 ring-[#14181F]/10"
                : "font-normal text-[#4E5563] hover:bg-[#F0EEE8]"
            }`}
          >
            Mi Hogar
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#14181F]/10 bg-white text-[#14181F] transition-colors duration-150 hover:bg-[#F0EEE8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] sm:h-11 sm:w-11"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-[18px] w-[18px]" strokeWidth={1.5} />
            ) : (
              <Menu className="h-[18px] w-[18px]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Panel desplegable móvil / tablet */}
      {mobileMenuOpen && (
        <div className="border-t border-[#14181F]/8 bg-[#F7F6F2] px-4 pb-4 pt-3 lg:hidden">
          <nav className="flex flex-col gap-1" aria-label="Navegación móvil">
            {NAV_VIEWS.map((item) => {
              const active = isViewActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => {
                    clearInstantTrial();
                    setMobileMenuOpen(false);
                  }}
                  className={`flex min-h-[44px] items-center justify-between rounded-lg px-3.5 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-white font-medium text-[#1D4ED8] ring-1 ring-[#14181F]/8"
                      : "font-normal text-[#14181F] hover:bg-[#F0EEE8]"
                  }`}
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <div className="my-2 h-px bg-[#14181F]/8" />

            {isGuest ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  exitGuestMode();
                }}
                className="flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1E40AF]"
              >
                Iniciar sesión o crear cuenta
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void logout();
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-3.5 text-sm font-normal text-[#4E5563] transition-colors duration-150 hover:bg-[#F0EEE8] hover:text-[#CE2C24]"
              >
                <LogOut
                  className="h-4 w-4 text-[#636A78]"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span>Cerrar sesión</span>
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
