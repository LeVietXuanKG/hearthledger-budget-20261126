// Publication-grade inline SVG charts for Tallymark (zero external dependencies, crisp round axes).
import { formatMoney } from '../math/cashflow-math.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderAllocationDonutSvg(rule, totalIncome) {
  const r = 39;
  const c = 2 * Math.PI * r;
  const segs = [
    { pct: rule.needs.pct, color: '#0F241D' },
    { pct: rule.savings.pct, color: '#0E7A5F' },
    { pct: rule.wants.pct, color: '#C64532' },
  ];
  let offset = 0;
  const circles = segs.map((s) => {
    const dash = Math.max(0, (s.pct / 100) * c - 2);
    const out = `<circle cx="56" cy="56" r="${r}" fill="none" stroke="${s.color}" stroke-width="13" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 56 56)"/>`;
    offset += (s.pct / 100) * c;
    return out;
  });
  return `
    <svg class="donut-svg" viewBox="0 0 112 112" role="img" aria-label="Monthly budget allocation donut">
      <circle cx="56" cy="56" r="${r}" fill="none" stroke="#E8E1D3" stroke-width="13"/>
      ${circles.join('')}
      <text x="56" y="51" text-anchor="middle" font-size="8" font-weight="700" fill="#55645D">MONTHLY</text>
      <text x="56" y="66" text-anchor="middle" font-size="13.5" font-weight="800" fill="#0F241D">${formatMoney(totalIncome)}</text>
    </svg>
  `;
}

export function renderCashflowCliffSvg(curve) {
  const w = 440;
  const h = 104;
  const padL = 36;
  const padR = 14;
  const padT = 16;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const minVal = Math.min(0, Math.floor(curve.minPoint.balance / 1000) * 1000);
  const maxVal = Math.max(4000, Math.ceil(curve.maxBalance / 2000) * 2000);
  const span = Math.max(1, maxVal - minVal);
  const xOf = (d) => padL + ((d - 1) / Math.max(1, curve.daysInMonth - 1)) * plotW;
  const yOf = (v) => padT + (1 - (v - minVal) / span) * plotH;

  const actualPts = curve.points.filter((p) => !p.projected);
  const projPts = curve.points.filter((p) => p.day >= curve.todayDay);
  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.day).toFixed(1)},${yOf(p.balance).toFixed(1)}`).join(' ');

  const actualPath = toPath(actualPts);
  const projPath = toPath(projPts);
  const baseY = yOf(0);
  const areaPath = actualPts.length > 0
    ? `${actualPath} L${xOf(actualPts[actualPts.length - 1].day).toFixed(1)},${baseY.toFixed(1)} L${xOf(actualPts[0].day).toFixed(1)},${baseY.toFixed(1)} Z`
    : '';

  const lowX = xOf(curve.minPoint.day);
  const lowY = yOf(curve.minPoint.balance);
  const todayX = xOf(curve.todayDay);
  const endX = xOf(curve.endPoint.day);
  const endY = yOf(curve.endPoint.balance);

  const ticks = [0, maxVal / 2, maxVal];
  const grid = ticks.map((v) => {
    const y = yOf(v);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? '#B7AEA0' : '#E6DFD2'}" stroke-width="${v === 0 ? '1.2' : '1'}" stroke-dasharray="${v === 0 ? '' : '3 3'}"/>
      <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8.8" fill="#55645D" font-family="monospace">$${Math.round(v / 1000)}k</text>
    `;
  });

  const xLabels = [1, 8, 15, 22, curve.daysInMonth].map((d) =>
    `<text x="${xOf(d).toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="8.5" fill="#55645D" font-family="monospace">Day ${d}</text>`
  );

  const lowPillX = Math.max(padL + 6, lowX - 96);
  const lowPillY = Math.max(padT + 2, lowY - 22);
  const endPillX = endX - 68;
  const endPillY = Math.max(padT + 1, endY - 22);

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="30-day checking balance cashflow cliff forecast">
      ${grid.join('')}
      ${xLabels.join('')}
      <line x1="${todayX.toFixed(1)}" y1="${padT - 2}" x2="${todayX.toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="#0F241D" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.55"/>
      <path d="${areaPath}" fill="rgba(14, 122, 95, 0.14)"/>
      <path d="${actualPath}" fill="none" stroke="#0F241D" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${projPath}" fill="none" stroke="#0E7A5F" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>
      <circle cx="${lowX.toFixed(1)}" cy="${lowY.toFixed(1)}" r="3.6" fill="#C64532" stroke="#FFF" stroke-width="1"><title>Lowest balance: ${formatMoney(curve.minPoint.balance)} on Day ${curve.minPoint.day}</title></circle>
      <circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="3.6" fill="#0E7A5F" stroke="#FFF" stroke-width="1"><title>Projected end-of-month balance: ${formatMoney(curve.endPoint.balance)}</title></circle>
      <rect x="${lowPillX.toFixed(1)}" y="${lowPillY.toFixed(1)}" width="86" height="15" rx="4" fill="#FFFDF8" fill-opacity="0.96" stroke="#E9A89E"/>
      <text x="${(lowPillX + 43).toFixed(1)}" y="${(lowPillY + 10.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#B53624">Low ${formatMoney(curve.minPoint.balance)} (D${curve.minPoint.day})</text>
      <text x="${(todayX + 4).toFixed(1)}" y="${padT + 8}" font-size="8.5" font-weight="700" fill="#0F241D">Today</text>
      <rect x="${endPillX.toFixed(1)}" y="${endPillY.toFixed(1)}" width="66" height="15" rx="4" fill="#FFFDF8" fill-opacity="0.96" stroke="#9AD6C2"/>
      <text x="${(endPillX + 33).toFixed(1)}" y="${(endPillY + 10.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0B664F">End ${formatMoney(curve.endPoint.balance)}</text>
    </svg>
  `;
}

export function renderAnnualCashflowSvg(history, activeMonthKey = '2026-11', compact = false) {
  const w = compact ? 640 : 620;
  const h = compact ? 132 : 210;
  const padL = 36;
  const padR = 10;
  const padT = compact ? 16 : 22;
  const padB = compact ? 20 : 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 9000;

  const yTicks = compact ? [0, 3000, 6000, 9000] : [0, 2000, 4000, 6000, 8000];
  const grid = yTicks.map((v) => {
    const y = padT + (1 - v / maxVal) * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? '#B7AEA0' : '#E6DFD2'}" stroke-width="${v === 0 ? '1.2' : '1'}" stroke-dasharray="${v === 0 ? '' : '3 3'}"/>
      <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="${compact ? '8.5' : '9.5'}" fill="#55645D" font-family="monospace">$${v / 1000}k</text>
    `;
  });

  const colW = plotW / history.length;
  const barW = Math.min(compact ? 30 : 32, colW * 0.62);

  const bars = history.map((row, idx) => {
    const cx = padL + idx * colW + colW / 2;
    const x = cx - barW / 2;
    const hNeeds = (row.needs / maxVal) * plotH;
    const hWants = (row.wants / maxVal) * plotH;
    const hSaved = (row.saved / maxVal) * plotH;
    const yNeeds = padT + plotH - hNeeds;
    const yWants = yNeeds - hWants;
    const ySaved = yWants - hSaved;
    const rate = Math.round((row.saved / row.income) * 100);
    const isAct = row.key === activeMonthKey;
    const frame = isAct
      ? `<rect x="${(x - 3).toFixed(1)}" y="${(ySaved - 13).toFixed(1)}" width="${(barW + 6).toFixed(1)}" height="${(padT + plotH - ySaved + 15).toFixed(1)}" rx="4" fill="#FEF4E2" stroke="#E3A02E" stroke-width="1.2"/>`
      : '';
    const tip = `${row.label}: Income ${formatMoney(row.income)} · Needs ${formatMoney(row.needs)} · Wants ${formatMoney(row.wants)} · Saved ${formatMoney(row.saved)} (${rate}%)`;
    return `
      <g>
        <title>${escapeHtml(tip)}</title>
        ${frame}
        <rect x="${x.toFixed(1)}" y="${yNeeds.toFixed(1)}" width="${barW.toFixed(1)}" height="${hNeeds.toFixed(1)}" fill="#0F241D"/>
        <rect x="${x.toFixed(1)}" y="${yWants.toFixed(1)}" width="${barW.toFixed(1)}" height="${hWants.toFixed(1)}" fill="#C64532"/>
        <rect x="${x.toFixed(1)}" y="${ySaved.toFixed(1)}" width="${barW.toFixed(1)}" height="${hSaved.toFixed(1)}" rx="2" fill="#0E7A5F"/>
        <text x="${cx.toFixed(1)}" y="${(ySaved - 3.5).toFixed(1)}" text-anchor="middle" font-size="${compact ? '8.3' : '9.2'}" font-weight="800" fill="${isAct ? '#9A5B06' : '#0B664F'}" font-family="monospace">${rate}%</text>
        <text x="${cx.toFixed(1)}" y="${h - 5}" text-anchor="middle" font-size="${compact ? '9' : '10'}" font-weight="${isAct ? '800' : '600'}" fill="${isAct ? '#0F241D' : '#55645D'}">${escapeHtml(row.month)}</text>
      </g>
    `;
  });

  const legend = compact ? '' : `
    <rect x="${padL}" y="4" width="10" height="7" rx="1.5" fill="#0F241D"/><text x="${padL + 14}" y="10.5" font-size="9.5" font-weight="700" fill="#0F241D">Needs</text>
    <rect x="${padL + 66}" y="4" width="10" height="7" rx="1.5" fill="#C64532"/><text x="${padL + 80}" y="10.5" font-size="9.5" font-weight="700" fill="#C64532">Wants</text>
    <rect x="${padL + 132}" y="4" width="10" height="7" rx="1.5" fill="#0E7A5F"/><text x="${padL + 146}" y="10.5" font-size="9.5" font-weight="700" fill="#0E7A5F">Saved &amp; Debt (% = Savings Rate)</text>
  `;

  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="12-month household cashflow and savings rate trend">${legend}${grid.join('')}${bars.join('')}</svg>`;
}

export function renderDebtPayoffSvg(sim) {
  const w = 540;
  const h = 196;
  const padL = 44;
  const padR = 16;
  const padT = 20;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxMonths = Math.max(48, Math.ceil(Math.max(sim.baseline.months, sim.accelerated.months) / 12) * 12);
  const maxBal = Math.max(25000, Math.ceil(sim.totalDebt / 5000) * 5000);

  const xOf = (m) => padL + (m / maxMonths) * plotW;
  const yOf = (val) => padT + (1 - val / maxBal) * plotH;
  const toPath = (curve) => curve.map((val, m) => `${m === 0 ? 'M' : 'L'}${xOf(m).toFixed(1)},${yOf(val).toFixed(1)}`).join(' ');

  const yTicks = [];
  for (let v = 0; v <= maxBal; v += 5000) yTicks.push(v);
  const gridLines = yTicks.map((val) => {
    const y = yOf(val);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${val === 0 ? '#B7AEA0' : '#E4DDD0'}" stroke-width="${val === 0 ? '1.2' : '1'}" stroke-dasharray="${val === 0 ? '' : '3 3'}"/>
      <text x="${padL - 7}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="9.5" fill="#55645D" font-family="monospace">$${val / 1000}k</text>
    `;
  });

  const xTicks = [];
  for (let m = 0; m <= maxMonths; m += 12) xTicks.push(m);
  const xLabels = xTicks.map((m) =>
    `<text x="${xOf(m).toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="9.5" fill="#55645D" font-family="monospace">Mo ${m}</text>`
  );

  const accEndX = xOf(sim.accelerated.months);
  const baseEndX = xOf(sim.baseline.months);
  const accArea = `${toPath(sim.accelerated.curve)} L${accEndX.toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;
  const stratLabel = sim.strategy === 'avalanche' ? 'Avalanche' : 'Snowball';
  const altLabel = sim.strategy === 'avalanche' ? 'Snowball' : 'Avalanche';

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Debt payoff trajectory comparing Avalanche, Snowball, and Minimums">
      <rect x="${padL}" y="4" width="12" height="3.5" rx="1.5" fill="#0F241D"/><text x="${padL + 16}" y="9.5" font-size="9.5" font-weight="700" fill="#0F241D">${stratLabel} (${sim.accelerated.months} mo)</text>
      <rect x="176" y="4" width="12" height="3.5" rx="1.5" fill="#C97B2E"/><text x="192" y="9.5" font-size="9.5" font-weight="700" fill="#A06017">${altLabel} (${sim.alternate.months} mo)</text>
      <rect x="312" y="4" width="12" height="3.5" rx="1.5" fill="#C64532"/><text x="328" y="9.5" font-size="9.5" font-weight="700" fill="#B53624">Minimums (${sim.baseline.months} mo)</text>
      ${gridLines.join('')}
      ${xLabels.join('')}
      <path d="${accArea}" fill="rgba(14, 122, 95, 0.14)"/>
      <path d="${toPath(sim.baseline.curve)}" fill="none" stroke="#C64532" stroke-width="2" stroke-dasharray="5 4"/>
      <path d="${toPath(sim.alternate.curve)}" fill="none" stroke="#C97B2E" stroke-width="2" stroke-dasharray="3 3"/>
      <path d="${toPath(sim.accelerated.curve)}" fill="none" stroke="#0F241D" stroke-width="2.9" stroke-linecap="round"/>
      <circle cx="${accEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="4.3" fill="#0F241D" stroke="#FFF" stroke-width="1"/>
      <circle cx="${baseEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="3.8" fill="#C64532" stroke="#FFF" stroke-width="1"/>
      <rect x="${Math.min(w - padR - 122, accEndX + 10).toFixed(1)}" y="${padT + plotH - 28}" width="118" height="20" rx="5" fill="#FFFDF8" fill-opacity="0.96" stroke="#9AD6C2"/>
      <text x="${Math.min(w - padR - 115, accEndX + 17).toFixed(1)}" y="${padT + plotH - 14.5}" font-size="10" font-weight="800" fill="#0F241D">Debt-free: ${sim.accelerated.months} mo</text>
      <rect x="${Math.max(padL + 10, baseEndX - 116).toFixed(1)}" y="${padT + 8}" width="112" height="19" rx="5" fill="#FFFDF8" fill-opacity="0.96" stroke="#E9A89E"/>
      <text x="${Math.max(padL + 17, baseEndX - 109).toFixed(1)}" y="${padT + 20.5}" font-size="9.5" font-weight="700" fill="#B53624">Minimums: ${sim.baseline.months} mo</text>
    </svg>
  `;
}
