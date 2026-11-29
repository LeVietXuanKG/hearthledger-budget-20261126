import {
  computeBudgetSummary,
  computeDailyCashflowCurve,
  computeRule503020,
  formatMoney,
} from '../math/cashflow-math.js';
import { runLedgerIntegrityAudit } from '../math/ledger-audit.js';
import {
  escapeHtml,
  renderAllocationDonutSvg,
  renderAnnualCashflowSvg,
  renderCashflowCliffSvg,
} from '../charts/ledger-charts.js';

export function renderOverviewDesk(root, state, { store }) {
  const summary = computeBudgetSummary(state);
  const rule = computeRule503020(state);
  const curve = computeDailyCashflowCurve(state);
  const audit = runLedgerIntegrityAudit(store.getWorkspace(), state);

  const annualIncome = state.history.reduce((s, r) => s + r.income, 0);
  const annualSaved = state.history.reduce((s, r) => s + r.saved, 0);
  const annualRate = annualIncome > 0 ? (annualSaved / annualIncome) * 100 : 0;
  const billsCoverPct = summary.remainingCash > 0
    ? Math.min(100, Math.round((summary.safeToSpend / summary.remainingCash) * 100))
    : 0;

  const mobilePriorityIds = new Set(['dining', 'housing', 'groceries', 'childcare']);
  const envRows = summary.envelopes.slice(0, 7).map((env) => {
    const isOver = env.remaining < 0;
    const isExactPaid = env.remaining === 0 && env.spent > 0;
    const clampedW = Math.min(100, Math.round(env.pct));
    const fillColor = isOver ? '#C64532' : env.color;
    const badgeClass = isOver ? 'badge-over' : isExactPaid ? 'badge-info' : env.pct >= 88 ? 'badge-warn' : 'badge-ok';
    const remLabel = isOver
      ? `Over ${formatMoney(Math.abs(env.remaining))}`
      : isExactPaid
        ? 'Paid ✓'
        : `${formatMoney(env.remaining)} left`;
    const coverBtn = isOver
      ? `<button type="button" class="btn-chip" data-cover-env="${env.id}" title="Move ${formatMoney(Math.ceil(Math.abs(env.remaining)))} from Kids Activities &amp; Home">Cover</button>`
      : '';
    const extraCls = mobilePriorityIds.has(env.id) || isOver ? '' : 'env-desktop-extra';
    return `
      <div class="env-row ${isOver ? 'is-over' : ''} ${extraCls}">
        <div class="env-top">
          <span class="env-dot" style="background:${env.color}"></span>
          <span class="env-name">${escapeHtml(env.name)}</span>
          <span class="env-bucket">${env.bucket}</span>
        </div>
        <div class="env-nums">
          <span><strong>${formatMoney(env.spent)}</strong> / ${formatMoney(env.available)}</span>
          <span class="badge ${badgeClass}">${remLabel}</span>
          ${coverBtn}
        </div>
        <div class="bar-track" title="${env.pct.toFixed(0)}% used (Day ${state.todayDay} pace ${summary.pacePct.toFixed(0)}%)">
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
          <strong>${escapeHtml(bill.name)}</strong>
          <small>Due ${escapeHtml(state.shortMonth.split(' ')[0])} ${bill.dueDay} · ${bill.autopay ? 'Autopay' : 'Manual pay'}</small>
        </span>
      </span>
      <span class="bill-right">${formatMoney(bill.amount)}</span>
    </label>
  `).join('');

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>${escapeHtml(state.monthLabel)} Household Cashflow Desk</h1>
        <p>${escapeHtml(state.householdName)} · Day ${state.todayDay} of ${state.daysInMonth} (${summary.pacePct.toFixed(0)}% pace) · ${summary.overBudgetCount > 0 ? `${summary.overBudgetCount} envelope needs cover` : 'Every envelope within plan'}</p>
      </div>
      <div class="head-tools">
        <a class="btn btn-primary" href="#/plan">Envelopes &amp; Subs &rarr;</a>
        <a class="btn btn-secondary" href="#/goals">Debt Simulator</a>
        <a class="btn btn-secondary" href="#/reports">12-Mo Audit</a>
      </div>
    </section>

    <section class="kpi-grid" aria-label="Monthly budget summary">
      <article class="kpi-card kpi-hero">
        <span class="kpi-label">Safe to Spend · After Bills</span>
        <div class="kpi-hero-row">
          <strong class="kpi-value">${formatMoney(summary.safeToSpend)}</strong>
          <span class="hero-pill">${formatMoney(summary.dailySafe)} / day</span>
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
        <span class="kpi-sub"><span>2 paydays · biweekly</span><span class="badge badge-ok">Zero-Based</span></span>
      </article>
      <article class="kpi-card k-teal kpi-mobile-hide">
        <span class="kpi-label">2026 Annual Wealth Built</span>
        <strong class="kpi-value">${formatMoney(annualSaved)}</strong>
        <span class="kpi-sub"><span>12-mo plan · ${formatMoney(annualIncome)} in</span><span class="badge badge-info">${annualRate.toFixed(1)}% avg</span></span>
      </article>
      <article class="kpi-card k-gold">
        <span class="kpi-label">Wealth Build Rate</span>
        <strong class="kpi-value">${summary.savingsRate.toFixed(1)}%</strong>
        <span class="kpi-sub"><span>${formatMoney(summary.savingsPlanned)}/mo saved</span><span class="badge badge-ok">+${(summary.savingsRate - 20).toFixed(1)} pts</span></span>
      </article>
    </section>

    <section class="grid-main">
      <div class="stack">
        <div class="card">
          <div class="card-head">
            <div>
              <h2>Envelope Pace Ledger</h2>
              <small>Vertical tick marks Day ${state.todayDay} pace (${summary.pacePct.toFixed(0)}%) · Rollovers included</small>
            </div>
            <a class="card-link" href="#/plan">All ${summary.envelopes.length} Envelopes &rarr;</a>
          </div>
          <div class="env-list">${envRows}</div>
        </div>

        <div class="card annual-desktop-card">
          <div class="card-head">
            <div>
              <h2>12-Month Household Cashflow Pulse (Jan–Dec 2026)</h2>
              <small>Needs (pine) · Wants (terracotta) · Saved &amp; Debt (emerald) · Active month highlighted</small>
            </div>
            <a class="card-link" href="#/reports">Full 12-Mo Report &rarr;</a>
          </div>
          ${renderAnnualCashflowSvg(state.history, state.monthKey, true)}
        </div>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <div>
              <h2>30-Day Cashflow Cliff Radar</h2>
              <small>Checking cushion after paydays &amp; scheduled bills</small>
            </div>
            <span class="badge ${curve.minPoint.balance >= 500 ? 'badge-ok' : 'badge-warn'}">Min ${formatMoney(curve.minPoint.balance)}</span>
          </div>
          ${renderCashflowCliffSvg(curve)}
        </div>

        <div class="card">
          <div class="card-head">
            <h2>50 / 30 / 20 Allocation &amp; Audit</h2>
            <a class="card-link" href="#/plan">Rebalance &rarr;</a>
          </div>
          <div class="donut-wrap">
            ${renderAllocationDonutSvg(rule, summary.totalIncome)}
            <div class="legend-list">
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#0F241D"></span><strong>Needs</strong></span>
                <span class="num">${formatMoney(rule.needs.amount)} (${rule.needs.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#C64532"></span><strong>Wants</strong></span>
                <span class="num">${formatMoney(rule.wants.amount)} (${rule.wants.pct.toFixed(0)}%)</span>
              </div>
              <div class="legend-item">
                <span class="legend-left"><span class="legend-swatch" style="background:#0E7A5F"></span><strong>Savings &amp; Debt</strong></span>
                <span class="num">${formatMoney(rule.savings.amount)} (${rule.savings.pct.toFixed(0)}%)</span>
              </div>
              <div class="rule-bar" aria-hidden="true">
                <div style="width:${rule.needs.pct.toFixed(1)}%;background:#0F241D"></div>
                <div style="width:${rule.wants.pct.toFixed(1)}%;background:#C64532"></div>
                <div style="width:${rule.savings.pct.toFixed(1)}%;background:#0E7A5F"></div>
              </div>
              <small style="color:var(--ink-muted)">Wants stay lean at ${rule.wants.pct.toFixed(0)}%, funding <strong>${rule.savings.pct.toFixed(1)}%</strong> wealth build.</small>
            </div>
          </div>
          <a class="audit-bar" href="#/reports">
            <span><strong>Ledger Reconciliation: ${audit.passed}/${audit.total} Checks Passed</strong> · $0.00 drift</span>
            <span>Inspect &rarr;</span>
          </a>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Upcoming Bills (${formatMoney(summary.upcomingBillsTotal)} Reserved)</h2>
            <a class="card-link" href="#/bills">Calendar &rarr;</a>
          </div>
          <div class="bill-list">${billsHtml || '<p style="margin:0;color:var(--emerald);font-weight:600;font-size:0.82rem">All scheduled bills for this month are paid.</p>'}</div>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-toggle-bill]').forEach((cb) => {
    cb.addEventListener('change', () => store.toggleBillPaid(cb.getAttribute('data-toggle-bill')));
  });
  root.querySelectorAll('[data-cover-env]').forEach((btn) => {
    btn.addEventListener('click', () => store.coverOverspend(btn.getAttribute('data-cover-env')));
  });
}
