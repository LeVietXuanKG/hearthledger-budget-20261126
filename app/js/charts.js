import { formatMoney } from './store.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderCashflowWaterfallSvg(summary, rule) {
  const total = Math.max(1, summary.totalIncome);
  const rows = [
    { label: 'Monthly Take-Home', value: summary.totalIncome, color: '#0F2942', sub: '2 paydays · 4 deposits' },
    { label: 'Essential Needs', value: rule.needs.amount, color: '#366291', sub: `${rule.needs.pct.toFixed(0)}% of income` },
    { label: 'Flexible Wants', value: rule.wants.amount, color: '#D6453A', sub: `${rule.wants.pct.toFixed(0)}% of income` },
    { label: 'Savings & Debt Extra', value: rule.savings.amount, color: '#0B7A6F', sub: `${rule.savings.pct.toFixed(0)}% wealth build` },
  ];
  const maxBar = 250;
  const parts = rows.map((r, idx) => {
    const y = 12 + idx * 46;
    const w = Math.max(10, Math.round((r.value / total) * maxBar));
    return `
      <text x="4" y="${y + 13}" font-size="11.5" font-weight="700" fill="#0F1E2E">${escapeHtml(r.label)}</text>
      <text x="4" y="${y + 27}" font-size="10" fill="#526275">${escapeHtml(r.sub)}</text>
      <rect x="148" y="${y + 4}" width="${maxBar}" height="20" rx="5" fill="#EDF1F7"/>
      <rect x="148" y="${y + 4}" width="${w}" height="20" rx="5" fill="${r.color}"/>
      <text x="${148 + maxBar + 8}" y="${y + 18}" font-size="11.5" font-weight="700" fill="#0F1E2E">${formatMoney(r.value)}</text>
    `;
  });
  return `<svg class="chart-svg" viewBox="0 0 462 198" role="img" aria-label="Monthly cashflow allocation waterfall">${parts.join('')}</svg>`;
}

export function renderDebtPayoffSvg(sim) {
  const w = 540;
  const h = 212;
  const padL = 52;
  const padR = 16;
  const padT = 16;
  const padB = 30;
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
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#DCE3ED" stroke-dasharray="${frac === 0 ? '' : '3 3'}"/>
      <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#526275">$${val}k</text>
    `;
  });

  const xTicks = [0, Math.round(maxMonths * 0.25), Math.round(maxMonths * 0.5), Math.round(maxMonths * 0.75), maxMonths].map((m) => {
    const x = padL + (m / maxMonths) * plotW;
    return `<text x="${x.toFixed(1)}" y="${h - 8}" text-anchor="middle" font-size="10" fill="#526275">Mo ${m}</text>`;
  });

  const accEndX = padL + (sim.accelerated.months / maxMonths) * plotW;
  const baseEndX = padL + (sim.baseline.months / maxMonths) * plotW;

  const accArea = `${toPath(sim.accelerated.curve)} L${accEndX.toFixed(1)},${(padT + plotH).toFixed(1)} L${padL},${(padT + plotH).toFixed(1)} Z`;

  return `
    <svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Debt payoff trajectory comparison">
      ${gridLines.join('')}
      ${xTicks.join('')}
      <path d="${accArea}" fill="rgba(11, 122, 111, 0.12)"/>
      <path d="${toPath(sim.baseline.curve)}" fill="none" stroke="#D6453A" stroke-width="2.2" stroke-dasharray="5 4"/>
      <path d="${toPath(sim.accelerated.curve)}" fill="none" stroke="#0F2942" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${accEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="4.5" fill="#0F2942"/>
      <circle cx="${baseEndX.toFixed(1)}" cy="${(padT + plotH).toFixed(1)}" r="4" fill="#D6453A"/>
      <rect x="${Math.min(w - padR - 116, accEndX + 10).toFixed(1)}" y="${padT + plotH - 28}" width="112" height="19" rx="5" fill="#FFFFFF" fill-opacity="0.95" stroke="#B7E1DA"/>
      <text x="${Math.min(w - padR - 110, accEndX + 16).toFixed(1)}" y="${padT + plotH - 15}" font-size="10.5" font-weight="700" fill="#0F2942">Debt-free: ${sim.accelerated.months} mo</text>
      <rect x="${Math.max(padL + 10, baseEndX - 116).toFixed(1)}" y="${padT + 6}" width="114" height="19" rx="5" fill="#FFFFFF" fill-opacity="0.94" stroke="#F4C4C0"/>
      <text x="${Math.max(padL + 16, baseEndX - 110).toFixed(1)}" y="${padT + 19}" font-size="10" font-weight="700" fill="#D6453A">Minimums: ${sim.baseline.months} mo</text>
    </svg>
  `;
}

export function renderMonthlyTrendSvg(history) {
  const w = 560;
  const h = 218;
  const padL = 48;
  const padR = 14;
  const padT = 18;
  const padB = 30;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 8400;

  const grid = [0, 2000, 4000, 6000, 8000].map((v) => {
    const y = padT + (1 - v / maxVal) * plotH;
    return `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="#DCE3ED" stroke-dasharray="${v === 0 ? '' : '3 3'}"/>
      <text x="${padL - 7}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10" fill="#526275">$${v / 1000}k</text>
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
      <rect x="${x.toFixed(1)}" y="${yNeeds.toFixed(1)}" width="${barW.toFixed(1)}" height="${hNeeds.toFixed(1)}" fill="#0F2942"/>
      <rect x="${x.toFixed(1)}" y="${yWants.toFixed(1)}" width="${barW.toFixed(1)}" height="${hWants.toFixed(1)}" fill="#D6453A"/>
      <rect x="${x.toFixed(1)}" y="${ySaved.toFixed(1)}" width="${barW.toFixed(1)}" height="${hSaved.toFixed(1)}" rx="3" fill="#0B7A6F"/>
      <text x="${cx.toFixed(1)}" y="${(ySaved - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="700" fill="#0B7A6F">${rate}%</text>
      <text x="${cx.toFixed(1)}" y="${h - 9}" text-anchor="middle" font-size="11" font-weight="700" fill="#0F1E2E">${escapeHtml(row.month)}</text>
    `;
  });

  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="Six month household spending and savings trend">${grid.join('')}${bars.join('')}</svg>`;
}
