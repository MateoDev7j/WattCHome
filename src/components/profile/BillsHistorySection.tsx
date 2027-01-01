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
      className="rounded-[14px] border border-[#7DD3FC]/18 bg-[#0B192E] p-6 text-[#F7F3E8] shadow-[0_10px_24px_-12px_rgba(2,8,22,0.75)] sm:p-8"
    >
      <div>
        <h2
          id="bills-heading"
          className="font-display inline-flex items-center gap-2 text-xl font-semibold tracking-[-0.02em] text-[#F7F3E8]"
        >
          <PixelBoltGlyph
            className="h-4 w-3.5 shrink-0"
            fill="#F6D54A"
            outline="#050E1C"
          />
          <span>Historial real de facturas (Luz y Agua)</span>
        </h2>
        <p className="mt-1 text-sm text-[#B8CEE6]">
          Registra tus recibos mensuales para comparar la estimación de tus
          aparatos con la factura real y llevar también el control del agua.
        </p>
      </div>

      {/* Comparativa rápida en tarjeta protagonista crema tipo recibo */}
      {latestBill && (
        <div className="receipt-card-cream mt-6 grid grid-cols-1 gap-4 rounded-[14px] p-5 md:grid-cols-3 md:divide-x md:divide-dashed md:divide-[#14213D]/25">
          <div className="md:pr-4">
            <span className="text-xs font-medium text-[#3F5249]">
              Estimación electrodomésticos (30 d)
            </span>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#0E1C16]">
              {formatEuro(monthlyEstimate.totalCost)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#465950]">
              {formatKwh(monthlyEstimate.totalKwh)} estimados
            </p>
          </div>

          <div className="md:px-4">
            <span className="text-xs font-medium text-[#3F5249]">
              Última factura ({formatBillMonthLabel(latestBill.mes)})
            </span>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-[#0E1C16]">
              {formatEuro(latestBill.luzImporte)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#465950]">
              {formatKwh(latestBill.luzKwh)} · Agua{" "}
              {formatDecimalEs(latestBill.aguaM3, 1)} m³ (
              {formatEuro(latestBill.aguaImporte)})
            </p>
          </div>

          <div className="md:pl-4">
            <span className="text-xs font-medium text-[#3F5249]">
              Desviación luz real vs estimada
            </span>
            <p
              className={`mt-1.5 font-mono text-2xl font-bold tabular-nums ${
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
        className="mt-6 border-t border-[#7DD3FC]/16 pt-6"
      >
        <h3 className="font-display text-sm font-semibold text-[#F7F3E8]">
          Registrar lectura mensual
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="sm:col-span-2 lg:col-span-4">
            <label
              htmlFor="bill-month"
              className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
            >
              Mes
            </label>
            <input
              id="bill-month"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              required
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3.5 font-mono text-xs text-[#F7F3E8] outline-none transition-colors duration-150 [color-scheme:dark] focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-kwh"
              className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-eur"
              className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-m3"
              className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-eur"
              className="mb-1.5 block text-xs font-medium text-[#B8CEE6]"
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
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/22 bg-[#071324] px-3 font-mono text-sm tabular-nums text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38] focus:ring-2 focus:ring-[#4ADE80]/22"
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
              className="h-11 w-full rounded-[10px] border border-[#7DD3FC]/20 bg-[#071324] px-3.5 text-xs text-[#F7F3E8] placeholder:text-[#7D98B8] outline-none transition-colors duration-150 focus:border-[#4ADE80] focus:bg-[#0D1E38]"
            />
          </div>
          <div className="sm:col-span-3">
            <SparkTrigger className="w-full">
              <button
                type="submit"
                disabled={saving}
                className="press-tactile h-11 w-full cursor-pointer rounded-[10px] bg-[#0D7D67] px-5 text-sm font-semibold text-white hover:bg-[#0B6E5B] disabled:bg-[#13243F] disabled:text-[#7D98B8]"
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
              className="mt-3 text-xs font-medium text-[#FCA5A5]"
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
              className="mt-3 inline-flex items-center gap-1.5 rounded-[10px] border border-[#4ADE80]/30 bg-[#0D7D67]/25 px-3 py-1.5 text-xs font-semibold text-[#6EE7B7]"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2} />
              <span>{feedback}</span>
            </motion.p>
          )}
        </AnimatePresence>
      </form>

      {/* Tabla de facturas o estado vacío ilustrado con rayo pixel desenchufado */}
      {bills.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-[14px] border border-[#7DD3FC]/18">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#7DD3FC]/16 bg-[#071324] text-xs font-semibold text-[#B8CEE6]">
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
            <tbody className="divide-y divide-[#7DD3FC]/12 bg-[#0B192E]">
              {bills.map((bill) => (
                <tr
                  key={bill.id}
                  className="transition-colors duration-150 hover:bg-[#112442]"
                >
                  <td className="px-4 py-3 font-semibold capitalize text-[#F7F3E8]">
                    {formatBillMonthLabel(bill.mes)}
                    {bill.notas && (
                      <span className="block text-xs font-normal normal-case text-[#9AB5D4]">
                        {bill.notas}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#C5D8EC]">
                    {formatDecimalEs(bill.luzKwh, 1)} kWh
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#F7F3E8]">
                    {formatEuro(bill.luzImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#C5D8EC]">
                    {formatDecimalEs(bill.aguaM3, 1)} m³
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#C5D8EC]">
                    {formatEuro(bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#4ADE80]">
                    {formatEuro(bill.luzImporte + bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadBillIntoForm(bill)}
                        className="h-8 cursor-pointer rounded-[8px] border border-[#7DD3FC]/22 bg-[#071324] px-2.5 text-xs font-semibold text-[#F7F3E8] transition-colors duration-150 hover:bg-[#13294B]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (uid) void deleteUserBill(uid, bill.id);
                        }}
                        className="h-8 cursor-pointer rounded-[8px] px-2.5 text-xs font-semibold text-[#9AB5D4] transition-colors duration-150 hover:bg-[#C93B2B]/20 hover:text-[#FCA5A5]"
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
        <div className="mt-6 flex flex-col items-center rounded-[14px] border border-[#7DD3FC]/16 bg-[#071324] px-6 py-8 text-center">
          <div className="relative h-36 w-36 overflow-hidden rounded-[14px] bg-[#F7F3E8] p-1 sm:h-40 sm:w-40">
            <div
              aria-hidden="true"
              className={`dither-placeholder-dark pointer-events-none absolute inset-0 transition-opacity duration-300 ${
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

          <p className="font-display mt-3 inline-flex items-center gap-1.5 text-base font-semibold text-[#F7F3E8]">
            <PixelBoltGlyph
              className="h-4 w-3.5 shrink-0"
              fill="#F6D54A"
              outline="#050E1C"
            />
            <span>Aún no has registrado facturas</span>
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#B8CEE6] sm:text-sm">
            Añade tu primera lectura mensual de luz o agua para compararla con
            el gasto estimado (mes de 30 días) de tus electrodomésticos.
          </p>
        </div>
      )}
    </section>
  );
}
