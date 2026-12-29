"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown } from "lucide-react";
import { EASE_EXIT, EASE_OUT_QUINT } from "@/lib/motion";

export interface CustomSelectOption<T extends string> {
  value: T;
  label: string;
}

interface CustomSelectProps<T extends string> {
  id?: string;
  ariaLabel?: string;
  value: T;
  options: ReadonlyArray<CustomSelectOption<T>>;
  onChange: (nextValue: T) => void;
  className?: string;
  size?: "md" | "sm";
}

/**
 * Selector desplegable accesible con popover animado (Emil Kowalski ease-out-quint).
 * Elimina inconsistencias de alineación y flechas nativas de <select> en Chromium/Windows.
 */
export function CustomSelect<T extends string>({
  id,
  ariaLabel,
  value,
  options,
  onChange,
  className = "",
  size = "md",
}: CustomSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const triggerHeight = size === "sm" ? "h-10" : "h-11";

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex ${triggerHeight} w-full cursor-pointer items-center justify-between gap-2 rounded-[10px] border bg-[#FFFDF8] px-3.5 text-left text-sm font-medium text-[#0E1C16] outline-none transition-colors duration-150 focus-visible:border-[#0B6E5B] focus-visible:ring-2 focus-visible:ring-[#0B6E5B]/20 ${
          open
            ? "border-[#0B6E5B] ring-2 ring-[#0B6E5B]/16"
            : "border-[#12201A]/20 hover:border-[#12201A]/34"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#5A6D64] transition-transform duration-200 ease-[var(--ease-out-quint)] ${
            open ? "rotate-180 text-[#0B6E5B]" : "rotate-0"
          }`}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{
              opacity: 0,
              y: -4,
              scale: 0.98,
              transition: { duration: 0.13, ease: EASE_EXIT },
            }}
            transition={{ duration: 0.18, ease: EASE_OUT_QUINT }}
            className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-[14px] border border-[#12201A]/18 bg-[#FFFDF8] p-1.5 shadow-[var(--shadow-float)]"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex min-h-[38px] w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-left text-sm transition-colors duration-150 ${
                      isSelected
                        ? "bg-[#0B6E5B]/10 font-semibold text-[#0B6E5B]"
                        : "font-medium text-[#0E1C16] hover:bg-[#F3EFE6]"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && (
                      <Check
                        className="h-4 w-4 shrink-0 text-[#0B6E5B]"
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
