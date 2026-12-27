"use client";

import { useState } from "react";
import { Check } from "lucide-react";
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
  const [feedback, setFeedback] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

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
      className="rounded-2xl border border-[#14181F]/8 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8"
    >
      <div>
        <h2
          id="bills-heading"
          className="text-xl font-medium tracking-[-0.015em] text-[#14181F]"
        >
          Historial real de facturas (Luz y Agua)
        </h2>
        <p className="mt-1 text-sm text-[#4E5563]">
          Registra tus recibos mensuales para comparar la estimación de tus
          aparatos con la factura real y llevar también el control del agua
        </p>
      </div>

      {/* Comparativa rápida si existe factura */}
      {latestBill && (
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
            <span className="text-xs text-[#636A78]">
              Estimación electrodomésticos (30 d)
            </span>
            <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#14181F]">
              {formatEuro(monthlyEstimate.totalCost)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#636A78]">
              {formatKwh(monthlyEstimate.totalKwh)} estimados
            </p>
          </div>

          <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
            <span className="text-xs text-[#636A78]">
              Última factura ({formatBillMonthLabel(latestBill.mes)})
            </span>
            <p className="mt-1.5 font-mono text-2xl font-medium tabular-nums text-[#14181F]">
              {formatEuro(latestBill.luzImporte)}
            </p>
            <p className="mt-0.5 font-mono text-xs tabular-nums text-[#636A78]">
              {formatKwh(latestBill.luzKwh)} · Agua{" "}
              {formatDecimalEs(latestBill.aguaM3, 1)} m³ (
              {formatEuro(latestBill.aguaImporte)})
            </p>
          </div>

          <div className="rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-4">
            <span className="text-xs text-[#636A78]">
              Desviación luz real vs estimada
            </span>
            <p
              className={`mt-1.5 font-mono text-2xl font-medium tabular-nums ${
                diffEur <= 0
                  ? "text-[#15803D]"
                  : diffEur > 6
                    ? "text-[#CE2C24]"
                    : "text-[#14181F]"
              }`}
            >
              {diffEur >= 0 ? "+" : ""}
              {formatEuro(diffEur)}
            </p>
            <p className="mt-0.5 text-xs text-[#4E5563]">
              {Math.abs(diffEur) <= 6
                ? "Tu estimación se ajusta al recibo real"
                : diffEur > 0
                  ? `Diferencia de +${formatKwh(Math.max(0, diffKwh))} o término fijo`
                  : "Gasto por debajo de lo estimado"}
            </p>
          </div>
        </div>
      )}

      {/* Formulario de alta / edición mensual con estilos de campo uniformes */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-xl border border-[#14181F]/8 bg-[#F7F6F2] p-5"
      >
        <h3 className="text-sm font-medium text-[#14181F]">
          Registrar lectura mensual
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-2">
            <label
              htmlFor="bill-month"
              className="mb-1.5 block text-xs font-medium text-[#4E5563]"
            >
              Mes
            </label>
            <input
              id="bill-month"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              required
              className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-xs text-[#14181F] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-kwh"
              className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
              className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-eur"
              className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
              className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-m3"
              className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
              className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-eur"
              className="mb-1.5 block text-xs font-medium text-[#4E5563]"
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
              className="h-10 w-full rounded-lg border border-[#14181F]/14 bg-white px-3 font-mono text-sm tabular-nums text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/15"
            />
          </div>

          <div className="flex items-end lg:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 w-full cursor-pointer rounded-lg bg-[#1D4ED8] px-4 text-sm font-medium text-white transition-[background-color,transform] duration-150 hover:bg-[#1E40AF] active:scale-[0.98] disabled:bg-[#E5E2D9] disabled:text-[#636A78]"
            >
              {saving ? "Guardando" : "Guardar mes"}
            </button>
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="bill-notes" className="sr-only">
            Nota opcional de la factura
          </label>
          <input
            id="bill-notes"
            type="text"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Nota opcional (ola de calor, vacaciones, cambio de tarifa)"
            className="h-10 w-full rounded-lg border border-[#14181F]/10 bg-white px-3.5 text-xs text-[#14181F] placeholder:text-[#636A78] outline-none transition-colors duration-150 focus:border-[#1D4ED8]"
          />
        </div>

        {formError && (
          <p className="mt-3 text-xs font-medium text-[#CE2C24]">{formError}</p>
        )}
        {feedback && (
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#15803D]">
            <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{feedback}</span>
          </p>
        )}
      </form>

      {/* Tabla de facturas con cabeceras sentence case y columnas tabulares alineadas */}
      {bills.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-[#14181F]/8">
          <table className="w-full min-w-[600px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#14181F]/8 bg-[#F7F6F2] text-xs font-medium text-[#4E5563]">
                <th className="px-4 py-3 font-medium">Mes</th>
                <th className="px-4 py-3 text-right font-medium">Luz (kWh)</th>
                <th className="px-4 py-3 text-right font-medium">Luz (€)</th>
                <th className="px-4 py-3 text-right font-medium">Agua (m³)</th>
                <th className="px-4 py-3 text-right font-medium">Agua (€)</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
                <th className="px-4 py-3 text-right font-medium">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#14181F]/8 bg-white">
              {bills.map((bill) => (
                <tr
                  key={bill.id}
                  className="transition-colors duration-150 hover:bg-[#F7F6F2]/70"
                >
                  <td className="px-4 py-3 font-medium capitalize text-[#14181F]">
                    {formatBillMonthLabel(bill.mes)}
                    {bill.notas && (
                      <span className="block text-xs font-normal normal-case text-[#636A78]">
                        {bill.notas}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#4E5563]">
                    {formatDecimalEs(bill.luzKwh, 1)} kWh
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-medium tabular-nums text-[#14181F]">
                    {formatEuro(bill.luzImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#4E5563]">
                    {formatDecimalEs(bill.aguaM3, 1)} m³
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-[#4E5563]">
                    {formatEuro(bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-xs font-medium tabular-nums text-[#1D4ED8]">
                    {formatEuro(bill.luzImporte + bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadBillIntoForm(bill)}
                        className="h-8 cursor-pointer rounded-md bg-[#F0EEE8] px-2.5 text-xs font-medium text-[#14181F] transition-colors duration-150 hover:bg-[#E5E2D9]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (uid) void deleteUserBill(uid, bill.id);
                        }}
                        className="h-8 cursor-pointer rounded-md px-2.5 text-xs font-medium text-[#636A78] transition-colors duration-150 hover:bg-[#CE2C24]/8 hover:text-[#CE2C24]"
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
        <div className="mt-6 rounded-xl border border-dashed border-[#14181F]/16 bg-[#F7F6F2] p-8 text-center">
          <p className="text-sm font-medium text-[#14181F]">
            Aún no has registrado facturas
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#4E5563]">
            Añade tu primera lectura mensual de luz o agua para compararla con
            el gasto estimado de tus electrodomésticos
          </p>
        </div>
      )}
    </section>
  );
}
