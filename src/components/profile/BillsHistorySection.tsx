"use client";

import { useState } from "react";
import {
  deleteUserBill,
  formatBillMonthLabel,
  saveUserBill,
  type MonthlyBill,
} from "@/lib/bills";
import { formatEuro, formatKwh, type HomePeriodSummary } from "@/lib/calculator";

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
      setFeedback(`Factura de ${formatBillMonthLabel(mes)} guardada correctamente.`);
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
      className="rounded-3xl border border-[#0A192F]/8 bg-white/95 p-6 shadow-[var(--shadow-apple)] backdrop-blur-xs sm:p-8"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center rounded-2xl bg-[#ADD8E6]/60 px-3 py-1 text-xs font-bold text-[#0A192F]">
            Seguimiento mensual · Luz y Agua
          </span>
          <h2
            id="bills-heading"
            className="mt-2.5 text-xl font-extrabold tracking-tight text-[#0A192F] sm:text-2xl"
          >
            Historial real de facturas (Luz y Agua)
          </h2>
          <p className="mt-1 text-xs text-[#475569] sm:text-sm">
            Registra tus recibos mensuales reales para comparar la estimación de
            tus electrodomésticos con tu gasto real en luz y controlar también
            el agua.
          </p>
        </div>
      </div>

      {/* Comparativa rápida: Estimación electrodomésticos vs Última factura real de luz */}
      {latestBill && (
        <div className="mt-6 grid grid-cols-1 gap-4 rounded-3xl border border-[#0000CD]/15 bg-[#FFFAF0] p-5 md:grid-cols-3">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-[#0A192F]/6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Estimación electrodomésticos (30 d)
            </span>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0000CD]">
              {formatEuro(monthlyEstimate.totalCost)}
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              {formatKwh(monthlyEstimate.totalKwh)} estimados
            </p>
          </div>

          <div className="rounded-2xl bg-white p-4 ring-1 ring-[#0A192F]/6">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569]">
              Última factura real ({formatBillMonthLabel(latestBill.mes)})
            </span>
            <p className="mt-1.5 text-2xl font-extrabold text-[#0A192F]">
              {formatEuro(latestBill.luzImporte)}
            </p>
            <p className="mt-0.5 text-xs text-[#475569]">
              {formatKwh(latestBill.luzKwh)} facturados · Agua:{" "}
              {latestBill.aguaM3.toFixed(1)} m³ ({formatEuro(latestBill.aguaImporte)})
            </p>
          </div>

          <div className="rounded-2xl bg-[#0A192F] p-4 text-white">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ADD8E6]">
              Desviación luz real vs estimada
            </span>
            <p className="mt-1.5 text-2xl font-extrabold text-[#FFD700]">
              {diffEur >= 0 ? "+" : ""}
              {formatEuro(diffEur)}
            </p>
            <p className="mt-0.5 text-xs text-white/80">
              {Math.abs(diffEur) <= 6
                ? "Tu estimación es muy precisa."
                : diffEur > 0
                  ? `Diferencia de +${formatKwh(Math.max(0, diffKwh))} o término fijo/impuestos.`
                  : "Estás gastando menos de lo proyectado."}
            </p>
          </div>
        </div>
      )}

      {/* Formulario de alta / edición mensual */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-3xl border border-[#0A192F]/8 bg-[#FFFAF0]/85 p-5"
      >
        <h3 className="text-sm font-extrabold text-[#0A192F]">
          Registrar lectura mensual
        </h3>

        <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-2">
            <label
              htmlFor="bill-month"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Mes
            </label>
            <input
              id="bill-month"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              required
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-xs font-bold text-[#0A192F] outline-none focus:border-[#0000CD]"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-kwh"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Luz (kWh)
            </label>
            <input
              id="bill-luz-kwh"
              type="number"
              min={0}
              step="0.1"
              placeholder="Ej. 240"
              value={luzKwh}
              onChange={(e) => setLuzKwh(e.target.value)}
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-luz-eur"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Importe Luz (€)
            </label>
            <input
              id="bill-luz-eur"
              type="number"
              min={0}
              step="0.01"
              placeholder="Ej. 58.40"
              value={luzImporte}
              onChange={(e) => setLuzImporte(e.target.value)}
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-bold text-[#0000CD] outline-none focus:border-[#0000CD]"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-m3"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Agua (m³)
            </label>
            <input
              id="bill-agua-m3"
              type="number"
              min={0}
              step="0.1"
              placeholder="Ej. 11.5"
              value={aguaM3}
              onChange={(e) => setAguaM3(e.target.value)}
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-semibold text-[#0A192F] outline-none focus:border-[#0000CD]"
            />
          </div>

          <div className="lg:col-span-2">
            <label
              htmlFor="bill-agua-eur"
              className="mb-1 block text-xs font-bold text-[#475569]"
            >
              Importe Agua (€)
            </label>
            <input
              id="bill-agua-eur"
              type="number"
              min={0}
              step="0.01"
              placeholder="Ej. 24.80"
              value={aguaImporte}
              onChange={(e) => setAguaImporte(e.target.value)}
              className="w-full rounded-2xl border border-[#0A192F]/12 bg-white px-3 py-2.5 text-sm font-bold text-[#0284C7] outline-none focus:border-[#0000CD]"
            />
          </div>

          <div className="flex items-end lg:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full cursor-pointer rounded-2xl bg-[#FFD700] px-4 py-2.5 text-xs font-extrabold text-[#0A192F] shadow-xs transition-transform hover:scale-[1.02] hover:brightness-95 disabled:opacity-50 sm:text-sm"
            >
              {saving ? "Guardando..." : "Guardar mes"}
            </button>
          </div>
        </div>

        <div className="mt-3">
          <label htmlFor="bill-notes" className="sr-only">
            Notas opcionales de la factura
          </label>
          <input
            id="bill-notes"
            type="text"
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Nota opcional (ej. ola de calor, vacaciones, cambio de tarifa...)"
            className="w-full rounded-2xl border border-[#0A192F]/10 bg-white px-3.5 py-2 text-xs font-medium text-[#0A192F] outline-none focus:border-[#0000CD]"
          />
        </div>

        {formError && (
          <p className="mt-3 text-xs font-bold text-[#FF2D20]">{formError}</p>
        )}
        {feedback && (
          <p className="mt-3 text-xs font-bold text-[#0000CD]">✓ {feedback}</p>
        )}
      </form>

      {/* Tabla / listado de facturas guardadas */}
      {bills.length > 0 ? (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#0A192F]/8">
          <table className="w-full min-w-[600px] border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#FFFAF0] text-[11px] font-bold uppercase tracking-wider text-[#475569]">
                <th className="px-4 py-3">Mes</th>
                <th className="px-4 py-3 text-right">Luz (kWh)</th>
                <th className="px-4 py-3 text-right">Luz (€)</th>
                <th className="px-4 py-3 text-right">Agua (m³)</th>
                <th className="px-4 py-3 text-right">Agua (€)</th>
                <th className="px-4 py-3 text-right">Total</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#0A192F]/8 bg-white">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-[#FFFAF0]/60">
                  <td className="px-4 py-3 font-extrabold capitalize text-[#0A192F]">
                    {formatBillMonthLabel(bill.mes)}
                    {bill.notas && (
                      <span className="block text-[11px] font-normal normal-case text-[#475569]">
                        {bill.notas}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#475569]">
                    {bill.luzKwh.toFixed(1)} kWh
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-[#0000CD]">
                    {formatEuro(bill.luzImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-[#475569]">
                    {bill.aguaM3.toFixed(1)} m³
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-[#0284C7]">
                    {formatEuro(bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold text-[#0A192F]">
                    {formatEuro(bill.luzImporte + bill.aguaImporte)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => loadBillIntoForm(bill)}
                        className="cursor-pointer rounded-xl bg-[#ADD8E6]/45 px-2.5 py-1 text-[11px] font-bold text-[#0A192F] hover:bg-[#ADD8E6]/80"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (uid) void deleteUserBill(uid, bill.id);
                        }}
                        className="cursor-pointer rounded-xl bg-[#FFFAF0] px-2.5 py-1 text-[11px] font-bold text-[#475569] hover:bg-[#FF2D20]/10 hover:text-[#FF2D20]"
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
        <div className="mt-6 rounded-2xl border border-dashed border-[#0A192F]/15 bg-[#FFFAF0]/80 p-8 text-center">
          <p className="text-sm font-bold text-[#0A192F]">
            Aún no has registrado facturas.
          </p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-[#475569]">
            Añade tu primera lectura de luz o agua para compararla con tus
            electrodomésticos.
          </p>
        </div>
      )}
    </section>
  );
}
