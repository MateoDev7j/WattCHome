"use client";

import { useCallback, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check } from "lucide-react";
import { PixelBoltGlyph } from "@/components/BrandMark";
import { SparkTrigger } from "@/components/ui/SparkEffect";
import {
  deleteUserBill,
  formatBillMonthLabel,
  saveUserBill,
  type MonthlyBill,
} from "@/lib/bills";
import {
  formatDecimalEs,
  formatEuro,
  formatKwh,
  type HomePeriodSummary,
} from "@/lib/calculator";
import { EASE_EXIT, EASE_OUT_QUINT } from "@/lib/motion";

interface BillsHistorySectionProps {
  uid: string | null;
  bills: ReadonlyArray<MonthlyBill>;
  monthlyEstimate: HomePeriodSummary;
  onGuestAttempt?: () => void;
}

export function BillsHistorySection({
  uid,
  bills,
  monthlyEstimate,
  onGuestAttempt,
}: BillsHistorySectionProps) {
  const [mes, setMes] = useState(() => new Date().toISOString().slice(0, 7));
  const [luzKwh, setLuzKwh] = useState("");
  const [luzImporte, setLuzImporte] = useState("");
  const [aguaM3, setAguaM3] = useState("");
  const [aguaImporte, setAguaImporte] = useState("");
  const [notas, setNotas] = useState("");
  const [saving, setSaving] = useState(false);
  const [emptyImgLoaded, setEmptyImgLoaded] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const setEmptyImgRef = useCallback((node: HTMLImageElement | null) => {
    if (node && node.complete && node.naturalWidth > 0) {
      setEmptyImgLoaded(true);
    }
  }, []);

  const latestBill = bills[0] ?? null;
  const diffEur = latestBill
    ? latestBill.luzImporte - monthlyEstimate.totalCost
    : 0;
  const diffKwh = latestBill ? latestBill.luzKwh - monthlyEstimate.totalKwh : 0;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!uid) {
      onGuestAttempt?.();
      return;
    }
    setFormError(null);
    setFeedback(null);

    const parsedLuzKwh = parseFloat(luzKwh.replace(",", ".")) || 0;
    const parsedLuzEur = parseFloat(luzImporte.replace(",", ".")) || 0;
    const parsedAguaM3 = parseFloat(aguaM3.replace(",", ".")) || 0;
    const parsedAguaEur = parseFloat(aguaImporte.replace(",", ".")) || 0;

    if (
      parsedLuzKwh <= 0 &&
      parsedLuzEur <= 0 &&
      parsedAguaM3 <= 0 &&
      parsedAguaEur <= 0
    ) {
      setFormError(
        "Introduce al menos un dato de electricidad o de agua para guardar la factura."
      );
      return;
    }

    setSaving(true);
    try {
      await saveUserBill(uid, {
        mes,
        luzKwh: parsedLuzKwh,
        luzImporte: parsedLuzEur,
        aguaM3: parsedAguaM3,
        aguaImporte: parsedAguaEur,
        notas,
      });
      setFeedback(`Factura de ${formatBillMonthLabel(mes)} guardada`);
      setLuzKwh("");
      setLuzImporte("");
      setAguaM3("");
      setAguaImporte("");
      setNotas("");
    } catch {
      setFormError(
        "No se pudo guardar la factura en este momento. Comprueba tu conexión e inténtalo de nuevo."
      );
    } finally {
      setSaving(false);
    }
  }

  function loadBillIntoForm(bill: MonthlyBill) {
    setMes(bill.mes);
    setLuzKwh(String(bill.luzKwh));
    setLuzImporte(String(bill.luzImporte));
    setAguaM3(String(bill.aguaM3));
    setAguaImporte(String(bill.aguaImporte));
    setNotas(bill.notas ?? "");
    setFeedback(null);
    setFormError(null);
  }

  return (
    <section
      id="facturas"
      aria-labelledby="bills-heading"
      className="rounded-[14px] border border-[#12201A]/16 bg-[#FFFDF8] p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div>
        <h2
          id="bills-heading"
          className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#0E1C16]"
        >
          <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
          <span>Historial real de facturas (Luz y Agua)</span>
        </h2>
        <p className="mt-1 text-sm text-[#3F5249]">
          Registra tus recibos mensuales para comparar la estimación de tus
          aparatos con la factura real y llevar también el control del agua.
        </p>
      </div>

      {/* Comparativa rápida en 3 columnas divididas por hairline */}
      {latestBill && (
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-[14px] border border-[#12201A]/14 bg-[#F3EFE6] p-5 md:grid-cols-3 md:divide-x md:divide-[#12201A]/12">
          <div className="md:pr-4">
            <span className="text-xs font-medium text-[#5A6D64]">
              Estimación electrodomésticos (30 d)
            </span>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0E1C16]">
              {formatEuro(monthlyEstimate.totalCost)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#5A6D64]">
              {formatKwh(monthlyEstimate.totalKwh)} estimados
            </p>
          </div>

          <div className="md:px-4">
            <span className="text-xs font-medium text-[#5A6D64]">
              Última factura ({formatBillMonthLabel(latestBill.mes)})
            </span>
            <p className="mt-1.5 font-mono text-2xl font-semibold tabular-nums text-[#0E1C16]">
              {formatEuro(latestBill.luzImporte)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#5A6D64]">
              {formatKwh(latestBill.luzKwh)} · Agua{" "}
              {formatDecimalEs(latestBill.aguaM3, 1)} m³ (
              {formatEuro(latestBill.aguaImporte)})
            </p>
          </div>

          <div className="md:pl-4">
            <span className="text-xs font-medium text-[#5A6D64]">
              Desviación luz real vs estimada
            </span>
            <p
              className={`mt-1.5 font-mono text-2xl font-semibold tabular-nums ${
                diffEur <= 0
                  ? "text-[#117A4B]"
                  : diffEur > 6
                    ? "text-[#C93B2B]"
                    : "text-[#0E1C16]"
              }`}
            >
              {diffEur >= 0 ? "+" : ""}
              {formatEuro(diffEur)}
            </p>
            <p className="mt-0.5 text-xs text-[#3F5249]">
              {Math.abs(diffEur) <= 6
                ? "Tu estimación se ajusta al recibo real"
                : diffEur > 0
                  ? `Diferencia de +${formatKwh(Math.max(0, diffKwh))} o término fijo`
                  : "Gasto por debajo de lo estimado"}
            </p>
          </div>
        </div>
      )}

      {/* Formulario de alta / edición mensual */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 border-t border-[#12201A]/12 pt-6"
      >
        <h3 className="font-display text-sm font-semibold text-[#0E1C16]">
          Registrar lectura mensual
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <label
              htmlFor="bill-month"
              className="mb-1.5 block text-xs font-medium text-[#3F5249]"
            >
              Mes
            </label>
            <input
              id="bill-month"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              required
              className="h-11 w-full rounded-[10px] border border-[#12201A]/20 bg-[#F3EFE6]/75 px-3.5 font-mono text-xs text-[#0E1C16] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8] focus:ring-2 focus:ring-[#0B6E5B]/18"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-kwh"
              className="mb-1.5 block text-xs font-medium text-[#3F5249]"
            >
              Luz (kWh)
            </label>
            <input
              id="bill-luz-kwh"
              type="text"
              inputMode="decimal"
              placeholder="240"
              value={luzKwh}
              onChange={(e) => setLuzKwh(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#12201A]/20 bg-[#F3EFE6]/75 px-3 font-mono text-sm tabular-nums text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8] focus:ring-2 focus:ring-[#0B6E5B]/18"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-eur"
              className="mb-1.5 block text-xs font-medium text-[#3F5249]"
            >
              Importe luz (€)
            </label>
            <input
              id="bill-luz-eur"
              type="text"
              inputMode="decimal"
              placeholder="58,40"
              value={luzImporte}
              onChange={(e) => setLuzImporte(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#12201A]/20 bg-[#F3EFE6]/75 px-3 font-mono text-sm tabular-nums text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8] focus:ring-2 focus:ring-[#0B6E5B]/18"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-m3"
              className="mb-1.5 block text-xs font-medium text-[#3F5249]"
            >
              Agua (m³)
            </label>
            <input
              id="bill-agua-m3"
              type="text"
              inputMode="decimal"
              placeholder="11,5"
              value={aguaM3}
              onChange={(e) => setAguaM3(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#12201A]/20 bg-[#F3EFE6]/75 px-3 font-mono text-sm tabular-nums text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8] focus:ring-2 focus:ring-[#0B6E5B]/18"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-eur"
              className="mb-1.5 block text-xs font-medium text-[#3F5249]"
            >
              Importe agua (€)
            </label>
            <input
              id="bill-agua-eur"
              type="text"
              inputMode="decimal"
              placeholder="24,80"
              value={aguaImporte}
              onChange={(e) => setAguaImporte(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#12201A]/20 bg-[#F3EFE6]/75 px-3 font-mono text-sm tabular-nums text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8] focus:ring-2 focus:ring-[#0B6E5B]/18"
            />
          </div>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-9">
            <label htmlFor="bill-notes" className="sr-only">
              Nota opcional de la factura
            </label>
            <input
              id="bill-notes"
              type="text"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Nota opcional (ola de calor, vacaciones, cambio de tarifa)"
              className="h-11 w-full rounded-[10px] border border-[#12201A]/18 bg-[#F3EFE6]/65 px-3.5 text-xs text-[#0E1C16] placeholder:text-[#5A6D64] outline-none transition-colors duration-150 focus:border-[#0B6E5B] focus:bg-[#FFFDF8]"
            />
          </div>
          <div className="sm:col-span-3">
            <SparkTrigger className="w-full">
              <button
                type="submit"
                disabled={saving}
                className="press-tactile h-11 w-full cursor-pointer rounded-full bg-[#0B6E5B] px-5 text-sm font-semibold text-white hover:bg-[#085747] disabled:bg-[#EAE4D7] disabled:text-[#5A6D64]"
              >
                {saving ? "Guardando…" : "Guardar mes"}
              </button>
            </SparkTrigger>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {formError && (
            <motion.p
              key="bill-error"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -4,
                transition: { duration: 0.14, ease: EASE_EXIT },
              }}
              transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
              className="mt-3 text-xs font-medium text-[#C93B2B]"
            >
              {formError}
            </motion.p>
          )}
          {feedback && (
            <motion.p
              key="bill-ok"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -4,
                transition: { duration: 0.14, ease: EASE_EXIT },
              }}
              transition={{ duration: 0.2, ease: EASE_OUT_QUINT }}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#117A4B]/20 bg-[#117A4B]/10 px-3 py-1.5 text-xs font-semibold text-[#117A4B]"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{feedback}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      {/* Tabla de facturas o estado vacío ilustrado con rayo pixel desenchufado */}
      {bills.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-[14px] border border-[#12201A]/16">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#12201A]/14 bg-[#F3EFE6] text-xs font-semibold text-[#3F5249]">
                <th className="px-4 py-3 font-semibold">Mes</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Luz (kWh)
                </th>
                <th className="px-4 py-3 text-right font-semibold">Luz (€)</th>
                <th className="px-4 py-3 text-right font-semibold">
                  Agua (m³)
                </th>
                <th className="px-4 py-3 text-right font-semibold">Agua (€)</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 text-right font-semibold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#12201A]/10 bg-[#FFFDF8]">
              {bills.map((bill) => (
                <tr
                  key={bill.id}
                  className="transition-colors duration-150 hover:bg-[#F3EFE6]/65"
                >
                  <td className="px-4 py-3 font-semibold capitalize text-[#0E1C16]">
                    {formatBillMonthLabel(bill.mes)}
                    {bill.notas && (
                      <span className="block text-xs font-normal normal-case text-[#5A6D64]">
                        {bill.notas}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#3F5249]">
                    {formatDecimalEs(bill.luzKwh, 1)} kWh
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0E1C16]">
                    {formatEuro(bill.luzImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#3F5249]">
                    {formatDecimalEs(bill.aguaM3, 1)} m³
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#3F5249]">
                    {formatEuro(bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0B6E5B]">
                    {formatEuro(bill.luzImporte + bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadBillIntoForm(bill)}
                        className="h-8 cursor-pointer rounded-[8px] border border-[#12201A]/14 bg-[#EAE4D7] px-2.5 text-xs font-semibold text-[#0E1C16] transition-colors duration-150 hover:bg-[#DFD8C8]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (uid) void deleteUserBill(uid, bill.id);
                        }}
                        className="h-8 cursor-pointer rounded-[8px] px-2.5 text-xs font-semibold text-[#5A6D64] transition-colors duration-150 hover:bg-[#C93B2B]/10 hover:text-[#C93B2B]"
                      >
                        Borrar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6 flex flex-col items-center rounded-[14px] border border-[#12201A]/16 bg-[#F3EFE6]/90 px-6 py-8 text-center">
          <div className="relative h-36 w-36 overflow-hidden rounded-[14px] bg-[#F8EBDA] sm:h-40 sm:w-40">
            <div
              aria-hidden="true"
              className={`dither-placeholder pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                emptyImgLoaded ? "opacity-0" : "opacity-100"
              }`}
            />
            <img
              ref={setEmptyImgRef}
              src="/images/empty-bills-pixel.jpg"
              alt="Ilustración pixel-art de un rayo dormido desenchufado"
              width={512}
              height={512}
              loading="eager"
              decoding="async"
              onLoad={() => setEmptyImgLoaded(true)}
              style={{
                maskImage:
                  "radial-gradient(circle at center, black 64%, transparent 98%)",
                WebkitMaskImage:
                  "radial-gradient(circle at center, black 64%, transparent 98%)",
              }}
              className={`pixel-art h-full w-full object-contain transition-opacity duration-400 ease-[var(--ease-out-quint)] ${
                emptyImgLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          </div>

          <p className="font-display mt-3 inline-flex items-center gap-1.5 text-base font-semibold text-[#0E1C16]">
            <PixelBoltGlyph className="h-4 w-3.5 shrink-0" />
            <span>Aún no has registrado facturas</span>
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#3F5249] sm:text-sm">
            Añade tu primera lectura mensual de luz o agua para compararla con
            el gasto estimado (mes de 30 días) de tus electrodomésticos.
          </p>
        </div>
      )}
    </section>
  );
}
