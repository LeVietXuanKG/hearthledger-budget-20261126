import { formatMoney } from '../math/cashflow-math.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderAllocationDonutSvg(rule, totalIncome) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const segs = [
    { pct: rule.needs.pct, color: '#143A2F' },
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
      <circle cx="56" cy="56" r="${r}" fill="none" stroke="#EBE5D8" stroke-width="13"/>
      ${circles.join('')}
      <text x="56" y="51" text-anchor="middle" font-size="8" font-weight="700" fill="#55645D">MONTHLY</text>
      <text x="56" y="66" text-anchor="middle" font-size="13.5" font-weight="800" fill="#16241F">${formatMoney(totalIncome)}</text>
    </svg>
  `;
}

export function renderCashflowCliffSvg(curve) {
  const w = 440;
  const h = 98;
  const padL = 38;
  const padR = 14;
  const padT = 15;
  const padB = 18;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const minVal = Math.min(0, curve.minPoint.balance);
  const maxVal = Math.max(2000, Math.ceil(curve.maxBalance / 1000) * 1000);
  const span = Math.max(1, maxVal - minVal);
  const xOf = (d) => padL + ((d - 1) / Math.max(1, curve.daysInMonth - 1)) * plotW;
  const yOf = (v) => padT + (1 - (v - minVal) / span) * plotH;

  const actualPts = curve.points.filter((p) => !p.projected);
  const projPts = curve.points.filter((p) => p.day >= curve.todayDay);
  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(p.day).toFixed(1)},${yOf(p.balance).toFixed(1)}`).join(' ');

  const actualPath = toPath(actualPts);
  const projPath = toPath(projPts);
  const baseY = yOf(minVal);
  const areaPath = actualPts.length > 0
    ? `${actualPath} L${xOf(actualPts[actualPts.length - 1].day).toFixed(1)},${baseY.toFixed(1)} L${xOf(actualPts[0].day).toFixed(1)},${baseY.toFixed(1)} Z`
    : '';

  const lowX = xOf(curve.minPoint.day);
  const lowY = yOf(curve.minPoint.balance);
  const todayX = xOf(curve.todayDay);
  const endX = xOf(curve.endPoint.day);
  const endY = yOf(curve.endPoint.balance);

  const ticks = [minVal, Math.round((minVal + maxVal) / 2 / 500) * 500, maxVal];
  const grid = ticks.map((v) => {
    const y = yOf(v);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#E6DFD2" stroke-dasharray="${v === minVal ? '' : '3 3'}"/>
      <text x="${padL - 5}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="8.5" fill="#55645D">$${(v / 1000).toFixed(v >= 1000 ? 1 : 0)}k</text>
    `;
  });

  const xLabels = [1, 8, 15, 22, curve.daysInMonth].map((d) =>
    `<text x="${xOf(d).toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="8.5" fill="#55645D">Day ${d}</text>`
  );

  const lowPillX = Math.max(padL + 6, lowX - 96);
  const lowPillY = Math.max(padT + 2, lowY - 22);
  const endPillX = endX - 68;
  const endPillY = Math.max(padT + 1, endY - 22);

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="30-day checking balance cashflow cliff forecast">
      ${grid.join('')}
      ${xLabels.join('')}
      <line x1="${todayX.toFixed(1)}" y1="${padT - 2}" x2="${todayX.toFixed(1)}" y2="${baseY.toFixed(1)}" stroke="#143A2F" stroke-width="1.2" stroke-dasharray="3 2" opacity="0.55"/>
      <path d="${areaPath}" fill="rgba(14, 122, 95, 0.14)"/>
      <path d="${actualPath}" fill="none" stroke="#143A2F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${projPath}" fill="none" stroke="#0E7A5F" stroke-width="2" stroke-dasharray="4 3" stroke-linecap="round"/>
      <circle cx="${lowX.toFixed(1)}" cy="${lowY.toFixed(1)}" r="3.5" fill="#C64532"/>
      <circle cx="${endX.toFixed(1)}" cy="${endY.toFixed(1)}" r="3.5" fill="#0E7A5F"/>
      <rect x="${lowPillX.toFixed(1)}" y="${lowPillY.toFixed(1)}" width="86" height="15" rx="4" fill="#FFFDF8" fill-opacity="0.94" stroke="#F2BEB6"/>
      <text x="${(lowPillX + 43).toFixed(1)}" y="${(lowPillY + 10.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#C64532">Low ${formatMoney(curve.minPoint.balance)} (D${curve.minPoint.day})</text>
      <text x="${(todayX + 4).toFixed(1)}" y="${padT + 8}" font-size="8.5" font-weight="700" fill="#143A2F">Today</text>
      <rect x="${endPillX.toFixed(1)}" y="${endPillY.toFixed(1)}" width="66" height="15" rx="4" fill="#FFFDF8" fill-opacity="0.94" stroke="#B7E2D3"/>
      <text x="${(endPillX + 33).toFixed(1)}" y="${(endPillY + 10.5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0E7A5F">End ${formatMoney(curve.endPoint.balance)}</text>
    </svg>
  `;
}

export function renderDebtPayoffSvg(sim) {
  const w = 540;
  const h = 192;
  const padL = 50;
  const padR = 16;
  const padT = 14;
  const padB = 26;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxMonths = Math.max(12, sim.baseline.months, sim.accelerated.months);
  const maxBal = Math.max(1000, sim.totalDebt);

  const toPath = (curve) => curve
    .map((val, m) => {
      const x = padL + (m / maxMonths) * plotW;
      const y = padT + (1 - val / maxBal) * plotH;
      return `${m === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const gridLines = [0, 0.25, 0.5, 0.75, 1].map((frac) => {
    const y = padT + (1 - frac) * plotH;
    const val = Math.round((maxBal * frac) / 1000);
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#E4DDD0" stroke-dasharray="${frac === 0 ? '' : '3 3'}"/>
      <text x="${padL - 8}" y="${(y + 3.5).toFixed(1)}" text-anchor="end" font-size="10" fill="#55645D">$${val}k</text>
    `;
  });

  const xTicks = [0, Math.round(maxMonths * 0.25), Math.round(maxMonths * 0.5), Math.round(maxMonths * 0.75), maxMonths].map((m) => {
    const x = padL + (m / maxMonths) * plotW;
    return `<text x="${x.toFixed(1)}" y="${h - 6}" text-anchor="middle" font-size="10" fill="#55645D">Mo ${m}</text>`;
  });

  const accEndX = padL + (sim.accelerated.months / maxMonths) * plotW;
  const baseEndX = padL + (sim.baseline.months / maxMonths) * plotW;
  const accArea = `${toPath(sim.accelerated.curve)} L${accEndX.toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Debt payoff trajectory comparison">
      ${gridLines.join('')}
      ${xTicks.join('')}
      <path d="${accArea}" fill="rgba(14, 122, 95, 0.13)"/>
      <path d="${toPath(sim.baseline.curve)}" fill="none" stroke="#C64532" stroke-width="2.2" stroke-dasharray="5 4"/>
      <path d="${toPath(sim.accelerated.curve)}" fill="none" stroke="#143A2F" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${accEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="4.5" fill="#143A2F"/>
      <circle cx="${baseEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="4" fill="#C64532"/>
      <rect x="${Math.min(w - padR - 118, accEndX + 10).toFixed(1)}" y="${padT + plotH - 26}" width="114" height="19" rx="5" fill="#FFFDF8" fill-opacity="0.96" stroke="#B7E2D3"/>
      <text x="${Math.min(w - padR - 111, accEndX + 17).toFixed(1)}" y="${padT + plotH - 13}" font-size="10.5" font-weight="700" fill="#143A2F">Debt-free: ${sim.accelerated.months} mo</text>
      <rect x="${Math.max(padL + 10, baseEndX - 118).toFixed(1)}" y="${padT + 4}" width="114" height="19" rx="5" fill="#FFFDF8" fill-opacity="0.96" stroke="#F2BEB6"/>
      <text x="${Math.max(padL + 17, baseEndX - 111).toFixed(1)}" y="${padT + 17}" font-size="10" font-weight="700" fill="#C64532">Minimums: ${sim.baseline.months} mo</text>
    </svg>
  `;
}

export function renderMonthlyTrendSvg(history) {
  const w = 560;
  const h = 212;
  const padL = 48;
  const padR = 14;
  const padT = 18;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 8400;

  const grid = [0, 2000, 4000, 6000, 8000].map((v) => {
    const y = padT + (1 - v / maxVal) * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#E4DDD0" stroke-dasharray="${v === 0 ? '' : '3 3'}"/>
      <text x="${padL - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#55645D">$${v / 1000}k</text>
    `;
  });

  const colW = plotW / history.length;
  const barW = Math.min(38, colW * 0.56);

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
    return `
      <rect x="${x.toFixed(1)}" y="${yNeeds.toFixed(1)}" width="${barW.toFixed(1)}" height="${hNeeds.toFixed(1)}" fill="#143A2F"/>
      <rect x="${x.toFixed(1)}" y="${yWants.toFixed(1)}" width="${barW.toFixed(1)}" height="${hWants.toFixed(1)}" fill="#C64532"/>
      <rect x="${x.toFixed(1)}" y="${ySaved.toFixed(1)}" width="${barW.toFixed(1)}" height="${hSaved.toFixed(1)}" rx="3" fill="#0E7A5F"/>
      <text x="${cx.toFixed(1)}" y="${(ySaved - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#0E7A5F">${rate}%</text>
      <text x="${cx.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="11" font-weight="700" fill="#16241F">${escapeHtml(row.month)}</text>
    `;
  });

  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Six month household spending and savings trend">${grid.join('')}${bars.join('')}</svg>`;
}
