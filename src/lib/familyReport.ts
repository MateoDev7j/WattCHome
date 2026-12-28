import {
  formatEuro,
  formatKwh,
  formatMinutesLabel,
  type HomePeriodSummary,
  type UserProfile,
} from "@/lib/calculator";
import { formatBillMonthLabel, type MonthlyBill } from "@/lib/bills";
import { buildCategoryDistribution } from "@/components/profile/HomeAnalyticsCharts";

interface FamilyReportParams {
  profile: UserProfile;
  userEmail?: string | null;
  dailySummary: HomePeriodSummary;
  weeklySummary: HomePeriodSummary;
  monthlySummary: HomePeriodSummary;
  bills: ReadonlyArray<MonthlyBill>;
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * Genera y abre un Resumen Familiar limpio imprimible/guardable en PDF
 * (con respaldo de descarga directa en .html si el navegador bloquea ventanas emergentes).
 */
export function downloadFamilySummaryReport({
  profile,
  userEmail,
  dailySummary,
  weeklySummary,
  monthlySummary,
  bills,
}: FamilyReportParams): void {
  if (typeof window === "undefined") return;

  const generatedAt = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  const categories = buildCategoryDistribution(monthlySummary);
  const topTips = monthlySummary.devices
    .filter((d) => Boolean(d.appliance.savingTip))
    .slice(0, 5);

  const appliancesRowsHtml =
    monthlySummary.devices.length > 0
      ? monthlySummary.devices
          .map(
            (entry) => `
          <tr>
            <td><strong>${escapeHtml(entry.appliance.name)}</strong>${
              entry.appliance.quantity > 1 ? ` ×${entry.appliance.quantity}` : ""
            }<br /><span class="muted">${escapeHtml(entry.appliance.categoryLabel)}</span></td>
            <td>${entry.appliance.watts} W</td>
            <td>${escapeHtml(formatMinutesLabel(entry.appliance.dailyMinutes))} · ${
              entry.appliance.daysPerWeek
            } d/sem</td>
            <td>${
              entry.appliance.includeStandby
                ? `${entry.appliance.standbyWatts} W`
                : "Apagado"
            }</td>
            <td class="num">${escapeHtml(formatKwh(entry.periodKwh))}</td>
            <td class="num strong">${escapeHtml(formatEuro(entry.periodCost))}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="6" class="muted">Sin electrodomésticos guardados todavía.</td></tr>`;

  const categoriesRowsHtml = categories
    .map(
      (cat) => `
      <div class="cat-row">
        <div class="cat-head">
          <span><i class="dot" style="background:${cat.color}"></i>${escapeHtml(cat.label)}</span>
          <strong>${escapeHtml(formatEuro(cat.cost))} (${Math.round(cat.percent)} %)</strong>
        </div>
        <div class="bar-bg"><div class="bar-fill" style="width:${Math.max(
          2,
          Math.round(cat.percent)
        )}%;background:${cat.color}"></div></div>
      </div>`
    )
    .join("");

  const billsRowsHtml =
    bills.length > 0
      ? bills
          .slice(0, 6)
          .map(
            (b) => `
          <tr>
            <td style="text-transform:capitalize">${escapeHtml(formatBillMonthLabel(b.mes))}</td>
            <td class="num">${b.luzKwh.toFixed(1)} kWh</td>
            <td class="num strong">${escapeHtml(formatEuro(b.luzImporte))}</td>
            <td class="num">${b.aguaM3.toFixed(1)} m³</td>
            <td class="num">${escapeHtml(formatEuro(b.aguaImporte))}</td>
            <td class="num strong">${escapeHtml(
              formatEuro(b.luzImporte + b.aguaImporte)
            )}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="6" class="muted">Aún no se han registrado facturas reales de luz o agua.</td></tr>`;

  const tipsHtml =
    topTips.length > 0
      ? topTips
          .map(
            (entry) => `
        <li>
          <strong>${escapeHtml(entry.appliance.name)}</strong> (${escapeHtml(
              formatEuro(entry.periodCost)
            )}/mes): ${escapeHtml(entry.appliance.savingTip ?? "")}
        </li>`
          )
          .join("")
      : `<li>Añade tus electrodomésticos habituales en <strong>Mi Hogar</strong> para recibir consejos de ahorro personalizados.</li>`;

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Resumen Familiar WattCHome · ${escapeHtml(profile.name)}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 32px 24px;
      font-family: "Manrope", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #EFF2EC;
      color: #0E1C16;
      line-height: 1.5;
    }
    .sheet {
      max-width: 860px;
      margin: 0 auto;
      background: #FCFDFB;
      border-radius: 16px;
      padding: 32px;
      border: 1px solid rgba(14, 28, 22, 0.1);
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 1px solid rgba(14, 28, 22, 0.1);
      padding-bottom: 20px;
    }
    .brand { font-family: "Bricolage Grotesque", sans-serif; font-size: 22px; font-weight: 600; letter-spacing: -0.03em; }
    .brand .c { color: #C93B2B; }
    .brand .h { color: #1E56A0; }
    .badge {
      display: inline-block;
      background: #E3E8DF;
      color: #3F5249;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 8px;
    }
    h1 { font-family: "Bricolage Grotesque", sans-serif; margin: 8px 0 4px; font-size: 22px; font-weight: 600; }
    h2 { font-family: "Bricolage Grotesque", sans-serif; margin: 28px 0 12px; font-size: 15px; font-weight: 600; color: #0E1C16; }
    .muted { color: #5A6D64; font-size: 12px; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      margin-top: 20px;
    }
    .kpi {
      background: #EFF2EC;
      border: 1px solid rgba(14, 28, 22, 0.1);
      border-radius: 12px;
      padding: 16px;
    }
    .kpi.primary {
      background: #0B1A15;
      color: #F3F6F1;
    }
    .kpi .val { font-family: "Azeret Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; font-size: 22px; font-weight: 500; margin-top: 6px; }
    .kpi.primary .val { color: #F3F6F1; }
    .cat-row { margin-bottom: 10px; }
    .cat-head { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
    .dot { display: inline-block; width: 8px; height: 8px; border-radius: 999px; margin-right: 8px; }
    .bar-bg { height: 6px; border-radius: 999px; background: #D5DDD2; overflow: hidden; }
    .bar-fill { height: 100%; border-radius: 999px; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px; }
    th, td { text-align: left; padding: 10px 8px; border-bottom: 1px solid rgba(14, 28, 22, 0.1); }
    th { font-size: 11px; font-weight: 600; color: #3F5249; background: #EFF2EC; }
    .num { text-align: right; white-space: nowrap; font-family: "Azeret Mono", ui-monospace, monospace; font-variant-numeric: tabular-nums; }
    .strong { font-weight: 600; color: #0B6E5B; }
    ul.tips { padding-left: 18px; margin: 8px 0; font-size: 13px; color: #3F5249; }
    ul.tips li { margin-bottom: 8px; }
    .actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-bottom: 16px;
    }
    .btn {
      background: #0B6E5B;
      color: #FFFFFF;
      border: 0;
      border-radius: 10px;
      padding: 10px 16px;
      font-weight: 600;
      cursor: pointer;
    }
    .footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid rgba(14, 28, 22, 0.1);
      font-size: 11px;
      color: #5A6D64;
      display: flex;
      justify-content: space-between;
    }
    @media print {
      body { background: #FFFFFF; padding: 0; }
      .sheet { border: 0; padding: 12px; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="actions">
      <button class="btn" onclick="window.print()">Imprimir / Guardar en PDF</button>
    </div>

    <div class="header">
      <div>
        <div class="brand">Watt<span class="c">C</span><span class="h">Home</span></div>
        <h1>Resumen Familiar · ${escapeHtml(profile.name)}</h1>
        <div class="muted">
          Espacio: ${profile.spaceType === "oficina" ? "Pequeña oficina" : "Vivienda familiar"} ·
          Tarifa: ${profile.pricePerKwh.toFixed(2)} €/kWh ·
          ${userEmail ? `Cuenta: ${escapeHtml(userEmail)} · ` : ""}
          Generado el ${escapeHtml(generatedAt)}
        </div>
      </div>
      <span class="badge">${
        monthlySummary.isProjection
          ? "Proyección a 30 días"
          : "Cálculo mensual real"
      }</span>
    </div>

    <div class="kpis">
      <div class="kpi">
        <div class="muted">Consumo diario</div>
        <div class="val">${escapeHtml(formatEuro(dailySummary.totalCost))}</div>
        <div class="muted">${escapeHtml(formatKwh(dailySummary.totalKwh))} / día</div>
      </div>
      <div class="kpi">
        <div class="muted">Consumo semanal (7 días)</div>
        <div class="val">${escapeHtml(formatEuro(weeklySummary.totalCost))}</div>
        <div class="muted">${escapeHtml(formatKwh(weeklySummary.totalKwh))} / sem</div>
      </div>
      <div class="kpi primary">
        <div style="font-size:12px;color:#9CA3AF">Estimación mensual (30 días)</div>
        <div class="val">${escapeHtml(formatEuro(monthlySummary.totalCost))}</div>
        <div style="font-size:12px;color:#9CA3AF">${escapeHtml(formatKwh(monthlySummary.totalKwh))} · Stand-by: <span style="color:#F59E0B">${escapeHtml(formatEuro(monthlySummary.totalStandbyCost))}</span></div>
      </div>
    </div>

    <h2>1. Distribución del gasto mensual por categoría</h2>
    ${categoriesRowsHtml}

    <h2>2. Desglose de electrodomésticos (${monthlySummary.devices.length})</h2>
    <table>
      <thead>
        <tr>
          <th>Aparato</th>
          <th>Potencia</th>
          <th>Uso habitual</th>
          <th>Stand-by</th>
          <th class="num">kWh / mes</th>
          <th class="num">Coste / mes</th>
        </tr>
      </thead>
      <tbody>${appliancesRowsHtml}</tbody>
    </table>

    <h2>3. Historial real de facturas (Luz y Agua)</h2>
    <table>
      <thead>
        <tr>
          <th>Mes</th>
          <th class="num">Luz (kWh)</th>
          <th class="num">Luz (€)</th>
          <th class="num">Agua (m³)</th>
          <th class="num">Agua (€)</th>
          <th class="num">Total mes</th>
        </tr>
      </thead>
      <tbody>${billsRowsHtml}</tbody>
    </table>

    <h2>4. Consejos personalizados de ahorro para tu hogar</h2>
    <ul class="tips">${tipsHtml}</ul>

    <div class="footer">
      <span>© 2026 WattCHome. Todos los derechos reservados.</span>
      <span>Creador: Mateo Ortuño · mateoortuno11@gmail.com</span>
    </div>
  </div>
</body>
</html>`;

  const printWin = window.open("", "_blank", "width=960,height=800");
  if (printWin) {
    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    printWin.focus();
    window.setTimeout(() => {
      try {
        printWin.print();
      } catch {
        // El usuario puede pulsar el botón "Imprimir / Guardar en PDF" dentro del documento
      }
    }, 350);
    return;
  }

  // Fallback de descarga directa si el navegador bloqueó popups
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `wattchome-resumen-familiar-${new Date().toISOString().slice(0, 10)}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
