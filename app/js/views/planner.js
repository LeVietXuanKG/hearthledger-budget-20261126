import {
  autoBalanceEnvelopes,
  computeBudgetSummary,
  computePaycheckPlan,
  computeRule503020,
  formatMoney,
  updateEnvelopePlan,
} from '../store.js';
import { escapeHtml, renderCashflowWaterfallSvg } from '../charts.js';

export function render(root, state) {
  const summary = computeBudgetSummary(state);
  const rule = computeRule503020(state);
  const paychecks = computePaycheckPlan(state);

  const tableRows = summary.envelopes.map((env) => {
    const isOver = env.remaining < 0;
    const statusBadge = isOver
      ? `<span class="badge badge-over">-${formatMoney(Math.abs(env.remaining))}</span>`
      : `<span class="badge badge-ok">+${formatMoney(env.remaining)}</span>`;
    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <span class="env-dot" style="background:${env.color}"></span>
            <div>
              <strong>${escapeHtml(env.name)}</strong>
              <div style="font-size:0.72rem;color:var(--ink-muted)">Paycheck #${env.paycheck} · ${env.bucket.toUpperCase()}</div>
            </div>
          </div>
        </td>
        <td class="r"><input class="budget-input" type="number" min="0" step="10" value="${env.planned}" data-env-plan="${env.id}" aria-label="Planned budget for ${escapeHtml(env.name)}"></td>
        <td class="r">${env.rollover > 0 ? `+${formatMoney(env.rollover)}` : '$0'}</td>
        <td class="r">${formatMoney(env.spent)}</td>
        <td class="r">${statusBadge}</td>
      </tr>
    `;
  }).join('');

  const renderPayBox = (p) => `
    <div class="paycheck-box">
      <h3><span>${escapeHtml(p.label)}</span><span class="num">${formatMoney(p.income)}</span></h3>
      ${p.items.map((e) => `<div class="paycheck-row"><span>${escapeHtml(e.name)}</span><span>${formatMoney(e.planned)}</span></div>`).join('')}
      <div class="paycheck-row">
        <span>Unassigned Buffer</span>
        <span style="color:${p.buffer < 0 ? 'var(--terracotta)' : 'var(--spruce)'}">${formatMoney(p.buffer)}</span>
      </div>
    </div>
  `;

  const zeroBannerBadge = summary.leftToAssign === 0
    ? '<span class="badge badge-ok">Zero-Based Balanced ($0 unassigned)</span>'
    : summary.leftToAssign > 0
      ? `<span class="badge badge-warn">${formatMoney(summary.leftToAssign)} unassigned</span>`
      : `<span class="badge badge-over">Over-assigned by ${formatMoney(Math.abs(summary.leftToAssign))}</span>`;

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Zero-Based Envelopes &amp; Paycheck Planner</h1>
        <p>Give every dollar of your ${formatMoney(summary.totalIncome)} monthly income a clear job across both biweekly paychecks.</p>
      </div>
      <div class="head-tools">
        ${zeroBannerBadge}
        <button type="button" class="btn btn-primary" id="auto-balance-btn" ${summary.leftToAssign === 0 ? 'disabled' : ''}>Auto-Balance to Savings</button>
      </div>
    </section>

    <section class="grid-plan">
      <div class="card">
        <div class="card-head">
          <h2>Monthly Envelope Allocations (Live Edit)</h2>
          <small>Rollover adds unused cash from October</small>
        </div>
        <table class="plan-table">
          <thead>
            <tr>
              <th>Envelope</th>
              <th class="r">Assigned</th>
              <th class="r">Rollover</th>
              <th class="r">Spent</th>
              <th class="r">Available</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
          <tfoot>
            <tr style="font-weight:700;background:var(--surface-alt)">
              <td>Total Household Plan (${summary.envelopes.length} envelopes)</td>
              <td class="r">${formatMoney(summary.totalPlanned)}</td>
              <td class="r">+${formatMoney(summary.totalRollover)}</td>
              <td class="r">${formatMoney(summary.totalSpent)}</td>
              <td class="r">${formatMoney(summary.remainingCash)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>Cash-Flow Allocation Waterfall</h2>
            <small>Income &rarr; Needs, Wants &amp; Wealth</small>
          </div>
          ${renderCashflowWaterfallSvg(summary, rule)}
          <div class="chart-caption">
            <span>Every dollar accounted for across Needs (${rule.needs.pct.toFixed(0)}%), Wants (${rule.wants.pct.toFixed(0)}%), and Savings/Debt (${rule.savings.pct.toFixed(0)}%).</span>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Biweekly Paycheck Split</h2>
            <small>Prevents mid-month cash crunch</small>
          </div>
          <div class="paycheck-grid">
            ${renderPayBox(paychecks.p1)}
            ${renderPayBox(paychecks.p2)}
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-env-plan]').forEach((input) => {
    input.addEventListener('change', () => {
      updateEnvelopePlan(input.getAttribute('data-env-plan'), input.value);
    });
  });
  root.querySelector('#auto-balance-btn')?.addEventListener('click', () => autoBalanceEnvelopes());
}
