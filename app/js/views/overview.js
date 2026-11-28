import {
  DAYS_IN_MONTH,
  TODAY_DAY,
  computeBudgetSummary,
  computeRule503020,
  coverOverspend,
  formatMoney,
  toggleBillPaid,
} from '../store.js';

function esc(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderAllocationDonut(rule, totalIncome) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const segs = [
    { pct: rule.needs.pct, color: '#0F2942' },
    { pct: rule.savings.pct, color: '#0B7A6F' },
    { pct: rule.wants.pct, color: '#D6453A' },
  ];
  let offset = 0;
  const circles = segs.map((s) => {
    const dash = Math.max(0, (s.pct / 100) * c - 2);
    const out = `<circle cx="62" cy="62" r="${r}" fill="none" stroke="${s.color}" stroke-width="14" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 62 62)"/>`;
    offset += (s.pct / 100) * c;
    return out;
  });
  return `
    <svg class="donut-svg" viewBox="0 0 124 124" role="img" aria-label="Monthly budget split donut">
      <circle cx="62" cy="62" r="${r}" fill="none" stroke="#E9EEF5" stroke-width="14"/>
      ${circles.join('')}
      <text x="62" y="57" text-anchor="middle" font-size="8.5" font-weight="700" fill="#526275">MONTHLY</text>
      <text x="62" y="73" text-anchor="middle" font-size="14.5" font-weight="800" fill="#0F1E2E">${formatMoney(totalIncome)}</text>
    </svg>
  `;
}

function renderCoverSavingsTrend(history) {
  const w = 420;
  const h = 76;
  const padL = 8;
  const padR = 8;
  const padT = 14;
  const padB = 16;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const maxVal = 8200;
  const colW = plotW / history.length;
  const barW = Math.min(34, colW * 0.56);

  const bars = history.map((row, i) => {
    const cx = padL + i * colW + colW / 2;
    const x = cx - barW / 2;
    const hN = (row.needs / maxVal) * plotH;
    const hW = (row.wants / maxVal) * plotH;
    const hS = (row.saved / maxVal) * plotH;
    const yN = padT + plotH - hN;
    const yW = yN - hW;
    const yS = yW - hS;
    const rate = Math.round((row.saved / row.income) * 100);
    const isNow = i === history.length - 1;
    return `
      <rect x="${x.toFixed(1)}" y="${yN.toFixed(1)}" width="${barW.toFixed(1)}" height="${hN.toFixed(1)}" fill="${isNow ? '#0F2942' : '#CBD6E4'}"/>
      <rect x="${x.toFixed(1)}" y="${yW.toFixed(1)}" width="${barW.toFixed(1)}" height="${hW.toFixed(1)}" fill="${isNow ? '#D6453A' : '#E7B4AF'}"/>
      <rect x="${x.toFixed(1)}" y="${yS.toFixed(1)}" width="${barW.toFixed(1)}" height="${hS.toFixed(1)}" rx="3" fill="${isNow ? '#0B7A6F' : '#65B5AC'}"/>
      <text x="${cx.toFixed(1)}" y="${(yS - 4).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${isNow ? '#0B7A6F' : '#526275'}">${rate}%</text>
      <text x="${cx.toFixed(1)}" y="${h - 4}" text-anchor="middle" font-size="10" font-weight="${isNow ? '800' : '600'}" fill="${isNow ? '#0F2942' : '#526275'}">${esc(row.month)}</text>
    `;
  });

  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="6-month savings rate trend from 28% to 31%">${bars.join('')}</svg>`;
}

export function renderOverviewView(root, state, { openQuickAddModal }) {
  const summary = computeBudgetSummary(state);
  const rule = computeRule503020(state);
  const spentPct = summary.totalIncome > 0 ? (summary.totalSpent / summary.totalIncome) * 100 : 0;
  const billsCoverPct = summary.remainingCash > 0 ? Math.min(100, Math.round((summary.safeToSpend / summary.remainingCash) * 100)) : 0;

  const envRows = summary.envelopes.slice(0, 8).map((env) => {
    const isOver = env.remaining < 0;
    const isExactPaid = env.remaining === 0 && env.spent > 0;
    const clampedW = Math.min(100, Math.round(env.pct));
    const fillColor = isOver ? '#D6453A' : env.color;
    const badgeClass = isOver ? 'badge-over' : isExactPaid ? 'badge-info' : env.pct >= 88 ? 'badge-warn' : 'badge-ok';
    const remLabel = isOver ? `Over ${formatMoney(Math.abs(env.remaining))}` : isExactPaid ? 'Paid ✓' : `${formatMoney(env.remaining)} left`;
    const coverBtn = isOver
      ? `<button type="button" class="btn-chip" data-cover-env="${env.id}" title="Move ${formatMoney(Math.ceil(Math.abs(env.remaining)))} from Kids Activities &amp; Home">Cover</button>`
      : '';
    return `
      <div class="env-row ${isOver ? 'is-over' : ''}">
        <div class="env-top">
          <span class="env-dot" style="background:${env.color}"></span>
          <span class="env-name">${esc(env.name)}</span>
          <span class="env-bucket">${env.bucket}</span>
        </div>
        <div class="env-nums">
          <span><strong>${formatMoney(env.spent)}</strong> / ${formatMoney(env.available)}</span>
          <span class="badge ${badgeClass}">${remLabel}</span>
          ${coverBtn}
        </div>
        <div class="bar-track" title="${env.pct.toFixed(0)}% used (month pace ${summary.pacePct.toFixed(0)}%)">
          <div class="bar-fill" style="width:${clampedW}%;background:${fillColor}"></div>
          <div class="bar-pace" style="left:${summary.pacePct.toFixed(1)}%"></div>
        </div>
      </div>
    `;
  }).join('');

  const billsHtml = summary.upcomingBills.slice(0, 4).map((bill) => `
    <label class="bill-item ${bill.paid ? 'paid' : ''}">
      <span class="bill-left">
        <input class="bill-check" type="checkbox" data-toggle-bill="${bill.id}" ${bill.paid ? 'checked' : ''}>
        <span class="bill-meta">
          <strong>${esc(bill.name)}</strong>
          <small>Due Nov ${bill.dueDay} · ${bill.autopay ? 'Autopay' : 'Manual pay'}</small>
        </span>
      </span>
      <span class="bill-right">${formatMoney(bill.amount)}</span>
    </label>
  `).join('');

  const recentTx = state.transactions.slice(0, 4).map((tx) => {
    const isInc = tx.type === 'income';
    return `
      <div class="activity-chip">
        <strong>${esc(tx.merchant)}</strong>
        <small>
          <span>${tx.date.slice(5)} · ${esc(tx.envelopeId)}</span>
          <span class="${isInc ? 'amt-income' : 'amt-expense'} num">${isInc ? '+' : '-'}${formatMoney(tx.amount, 2)}</span>
        </small>
      </div>
    `;
  }).join('');

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>${esc(state.monthLabel)} Cashflow Desk</h1>
        <p>${esc(state.householdName)} · Day ${TODAY_DAY} of ${DAYS_IN_MONTH} (${summary.pacePct.toFixed(0)}% pace) · ${summary.overBudgetCount > 0 ? `${summary.overBudgetCount} envelope needs cover` : 'Every envelope within plan'}</p>
      </div>
      <div class="head-tools">
        <a class="btn btn-secondary" href="#/plan">Adjust Envelopes</a>
        <a class="btn btn-secondary" href="#/goals">Debt &amp; Runway</a>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Monthly budget summary">
      <article class="kpi-card kpi-hero">
        <span class="kpi-label">Safe to Spend · After Bills</span>
        <div class="kpi-hero-row">
          <strong class="kpi-value">${formatMoney(summary.safeToSpend)}</strong>
          <span class="hero-rate-pill">${formatMoney(summary.dailySafe)} / day</span>
        </div>
        <span class="kpi-sub">
          <span>${formatMoney(summary.remainingCash)} cash &minus; ${formatMoney(summary.upcomingBillsTotal)} bills</span>
          <span>${summary.daysRemaining}d left</span>
        </span>
        <div class="hero-bar" aria-hidden="true"><span style="width:${billsCoverPct}%"></span></div>
      </article>
      <article class="kpi-card">
        <span class="kpi-label">Monthly Take-Home</span>
        <strong class="kpi-value">${formatMoney(summary.totalIncome)}</strong>
        <span class="kpi-sub"><span>2 paydays · 100% received</span><span class="badge badge-ok">Zero-Based</span></span>
      </article>
      <article class="kpi-card">
        <span class="kpi-label">Spent &amp; Funded</span>
        <strong class="kpi-value">${formatMoney(summary.totalSpent)}</strong>
        <span class="kpi-sub"><span>${spentPct.toFixed(1)}% · fixed &amp; saves in</span><span class="badge badge-info">On Pace</span></span>
      </article>
      <article class="kpi-card">
        <span class="kpi-label">Wealth Build Rate</span>
        <strong class="kpi-value">${summary.savingsRate.toFixed(1)}%</strong>
        <span class="kpi-sub"><span>${formatMoney(summary.savingsPlanned)}/mo saved + debt</span><span class="badge badge-ok">${summary.savingsRate >= 20 ? '+' : ''}${(summary.savingsRate - 20).toFixed(1)} pts</span></span>
      </article>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <div>
            <h2>Envelope Pace Ledger</h2>
            <small>Vertical marker tracks Day ${TODAY_DAY} pace (${summary.pacePct.toFixed(0)}%)</small>
          </div>
          <a class="card-link" href="#/plan">All ${summary.envelopes.length} Envelopes &rarr;</a>
        </div>
        <div class="env-list">${envRows}</div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>50 / 30 / 20 Allocation</h2>
            <a class="card-link" href="#/plan">Rebalance &rarr;</a>
          </div>
          <div class="donut-wrap">
            ${renderAllocationDonut(rule, summary.totalIncome)}
            <div class="legend-list">
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#0F2942"></span><strong>Needs</strong></span>
                <span class="num">${formatMoney(rule.needs.amount)} (${rule.needs.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#D6453A"></span><strong>Wants</strong></span>
                <span class="num">${formatMoney(rule.wants.amount)} (${rule.wants.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#0B7A6F"></span><strong>Savings &amp; Debt</strong></span>
                <span class="num">${formatMoney(rule.savings.amount)} (${rule.savings.pct.toFixed(0)}%)</span>
              </div>
              <div class="rule-bar" aria-hidden="true">
                <div class="rule-seg" style="width:${rule.needs.pct.toFixed(1)}%;background:#0F2942"></div>
                <div class="rule-seg" style="width:${rule.wants.pct.toFixed(1)}%;background:#D6453A"></div>
                <div class="rule-seg" style="width:${rule.savings.pct.toFixed(1)}%;background:#0B7A6F"></div>
              </div>
              <small style="color:var(--ink-muted)">Wants are 17 pts lean, lifting wealth build to <strong>${rule.savings.pct.toFixed(1)}%</strong>.</small>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h2>6-Month Savings Rate Trend</h2>
              <small>Needs · Wants · Saved (+debt)</small>
            </div>
            <a class="card-link" href="#/reports">Full Report &rarr;</a>
          </div>
          ${renderCoverSavingsTrend(state.history)}
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Upcoming Bills (${formatMoney(summary.upcomingBillsTotal)} Reserved)</h2>
            <a class="card-link" href="#/bills">Calendar &rarr;</a>
          </div>
          <div class="bill-list">${billsHtml || '<p style="margin:0;color:var(--teal);font-weight:600">All scheduled November bills are paid.</p>'}</div>
        </div>
      </div>
    </section>

    <section class="card" style="margin-top:12px">
      <div class="card-head">
        <h2>Latest Ledger Activity</h2>
        <div style="display:flex;gap:8px;align-items:center">
          <button type="button" class="btn btn-sm btn-secondary" data-quick-add="groceries">+ Add</button>
          <a class="card-link" href="#/transactions">All ${state.transactions.length} Entries &rarr;</a>
        </div>
      </div>
      <div class="activity-strip">${recentTx}</div>
    </section>
  `;

  root.querySelectorAll('[data-toggle-bill]').forEach((cb) => {
    cb.addEventListener('change', () => toggleBillPaid(cb.getAttribute('data-toggle-bill')));
  });
  root.querySelectorAll('[data-cover-env]').forEach((btn) => {
    btn.addEventListener('click', () => coverOverspend(btn.getAttribute('data-cover-env')));
  });
  root.querySelector('[data-quick-add]')?.addEventListener('click', () => openQuickAddModal('groceries'));
}
