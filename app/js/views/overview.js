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
  const r = 56;
  const c = 2 * Math.PI * r;
  const segs = [
    { label: 'Needs', pct: rule.needs.pct, color: '#14453D' },
    { label: 'Savings & Debt', pct: rule.savings.pct, color: '#B57D24' },
    { label: 'Wants', pct: rule.wants.pct, color: '#C8553D' },
  ];
  let offset = 0;
  const circles = segs.map((s) => {
    const dash = Math.max(0, (s.pct / 100) * c - 2);
    const out = `<circle cx="81" cy="81" r="${r}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${dash.toFixed(2)} ${(c - dash).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 81 81)"/>`;
    offset += (s.pct / 100) * c;
    return out;
  });
  return `
    <svg class="donut-svg" viewBox="0 0 162 162" role="img" aria-label="Monthly budget split donut">
      <circle cx="81" cy="81" r="${r}" fill="none" stroke="#ECE7DC" stroke-width="18"/>
      ${circles.join('')}
      <text x="81" y="75" text-anchor="middle" font-size="10.5" font-weight="700" fill="#566360">MONTHLY PLAN</text>
      <text x="81" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#1A2321">${formatMoney(totalIncome)}</text>
    </svg>
  `;
}

export function renderOverviewView(root, state, { openQuickAddModal }) {
  const summary = computeBudgetSummary(state);
  const rule = computeRule503020(state);
  const spentPct = summary.totalIncome > 0 ? (summary.totalSpent / summary.totalIncome) * 100 : 0;

  const envRows = summary.envelopes.slice(0, 8).map((env) => {
    const isOver = env.remaining < 0;
    const clampedW = Math.min(100, Math.round(env.pct));
    const fillColor = isOver ? '#C8553D' : env.color;
    const badgeClass = isOver ? 'badge-over' : env.pct >= 88 ? 'badge-warn' : 'badge-ok';
    const remLabel = isOver ? `Over ${formatMoney(Math.abs(env.remaining))}` : `${formatMoney(env.remaining)} left`;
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
      <span class="bill-right">
        <span>${formatMoney(bill.amount)}</span>
      </span>
    </label>
  `).join('');

  const recentTx = state.transactions.slice(0, 4).map((tx) => {
    const isInc = tx.type === 'income';
    return `
      <div class="bill-item">
        <span class="bill-meta">
          <strong>${esc(tx.merchant)}</strong>
          <small>${tx.date.slice(5)} · ${esc(tx.note || tx.envelopeId)}</small>
        </span>
        <span class="${isInc ? 'amt-income' : 'amt-expense'} num">${isInc ? '+' : '-'}${formatMoney(tx.amount, 2)}</span>
      </div>
    `;
  }).join('');

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>${esc(state.monthLabel)} Household Budget</h1>
        <p>${esc(state.householdName)} · Day ${TODAY_DAY} of ${DAYS_IN_MONTH} (${summary.pacePct.toFixed(0)}% through month) · ${summary.overBudgetCount > 0 ? `${summary.overBudgetCount} envelope needs rebalancing` : 'Every envelope within plan'}</p>
      </div>
      <div class="head-tools">
        <a class="btn btn-secondary" href="#/plan">Adjust Envelopes</a>
        <a class="btn btn-secondary" href="#/goals">Debt &amp; Runway</a>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Monthly budget summary">
      <article class="kpi-card">
        <span class="kpi-label">Monthly Take-Home</span>
        <strong class="kpi-value">${formatMoney(summary.totalIncome)}</strong>
        <span class="kpi-sub"><span>2 paydays · 100% received</span><span class="badge badge-ok">Zero-Based</span></span>
      </article>
      <article class="kpi-card accent-sage">
        <span class="kpi-label">Spent &amp; Funded So Far</span>
        <strong class="kpi-value">${formatMoney(summary.totalSpent)}</strong>
        <span class="kpi-sub"><span>${spentPct.toFixed(1)}% · mortgage &amp; saves in</span><span class="badge badge-info">Fixed Paid</span></span>
      </article>
      <article class="kpi-card accent-ochre">
        <span class="kpi-label">Savings &amp; Debt Extra</span>
        <strong class="kpi-value">${summary.savingsRate.toFixed(1)}%</strong>
        <span class="kpi-sub"><span>${formatMoney(summary.savingsPlanned)}/mo planned</span><span class="badge badge-ok">${summary.savingsRate >= 20 ? '+' : ''}${(summary.savingsRate - 20).toFixed(1)} pts vs 20%</span></span>
      </article>
      <article class="kpi-card accent-terra">
        <span class="kpi-label">Remaining Cash + Rollover</span>
        <strong class="kpi-value">${formatMoney(summary.remainingCash)}</strong>
        <span class="kpi-sub"><span>${summary.upcomingBills.length} bills left (${formatMoney(summary.upcomingBillsTotal)})</span><span class="badge badge-warn">Covered ✓</span></span>
      </article>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <div>
            <h2>Envelope Spending vs. Month Pace</h2>
            <small>Vertical marker shows Day ${TODAY_DAY} pace (${summary.pacePct.toFixed(0)}%)</small>
          </div>
          <a class="card-link" href="#/plan">Full 10 Envelopes &rarr;</a>
        </div>
        <div class="env-list">${envRows}</div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>50 / 30 / 20 Cashflow Split</h2>
            <a class="card-link" href="#/reports">6-Mo Trend &rarr;</a>
          </div>
          <div class="donut-wrap">
            ${renderAllocationDonut(rule, summary.totalIncome)}
            <div class="legend-list">
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#14453D"></span><strong>Needs</strong></span>
                <span class="num">${formatMoney(rule.needs.amount)} (${rule.needs.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#C8553D"></span><strong>Wants</strong></span>
                <span class="num">${formatMoney(rule.wants.amount)} (${rule.wants.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#B57D24"></span><strong>Savings &amp; Debt</strong></span>
                <span class="num">${formatMoney(rule.savings.amount)} (${rule.savings.pct.toFixed(0)}%)</span>
              </div>
              <div class="rule-bar" aria-hidden="true">
                <div class="rule-seg" style="width:${rule.needs.pct.toFixed(1)}%;background:#14453D"></div>
                <div class="rule-seg" style="width:${rule.wants.pct.toFixed(1)}%;background:#C8553D"></div>
                <div class="rule-seg" style="width:${rule.savings.pct.toFixed(1)}%;background:#B57D24"></div>
              </div>
              <small style="color:var(--ink-muted)">Target: 50% Needs · 30% Wants · 20% Savings. Wants are 17 pts lean, boosting wealth building to <strong>${rule.savings.pct.toFixed(1)}%</strong>.</small>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Upcoming Bills (Next 12 Days)</h2>
            <a class="card-link" href="#/bills">Calendar &rarr;</a>
          </div>
          <div class="bill-list">${billsHtml || '<p style="margin:0;color:var(--sage);font-weight:600">All scheduled November bills are paid.</p>'}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Latest Ledger Activity</h2>
            <div style="display:flex;gap:8px;align-items:center">
              <button type="button" class="btn btn-sm btn-secondary" data-quick-add="groceries">+ Add</button>
              <a class="card-link" href="#/transactions">All ${state.transactions.length} &rarr;</a>
            </div>
          </div>
          <div class="bill-list">${recentTx}</div>
        </div>
      </div>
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
