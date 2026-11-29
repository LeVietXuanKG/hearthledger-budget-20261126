import {
  computeBudgetSummary,
  computePaycheckPlan,
  computeSubscriptionAudit,
  formatMoney,
} from '../math/cashflow-math.js';
import { escapeHtml } from '../charts/ledger-charts.js';

export function renderEnvelopesPlanner(root, state, { store }) {
  const summary = computeBudgetSummary(state);
  const paychecks = computePaycheckPlan(state);
  const subs = computeSubscriptionAudit(state.subscriptions);

  const tableRows = summary.envelopes.map((env) => {
    const isOver = env.remaining < 0;
    const statusCell = isOver
      ? `<span class="badge badge-over">-${formatMoney(Math.abs(env.remaining))}</span> <button type="button" class="btn-chip" data-cover-env="${env.id}">Cover</button>`
      : `<span class="badge badge-ok">+${formatMoney(env.remaining)}</span>`;
    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:7px">
            <span class="env-dot" style="background:${env.color}"></span>
            <div>
              <strong>${escapeHtml(env.name)}</strong>
              <div style="font-size:0.69rem;color:var(--ink-muted)">Paycheck #${env.paycheck} · ${env.bucket.toUpperCase()}</div>
            </div>
          </div>
        </td>
        <td class="r"><input class="budget-input" type="number" min="0" step="10" value="${env.planned}" data-env-plan="${env.id}" aria-label="Planned budget for ${escapeHtml(env.name)}"></td>
        <td class="r">${env.rollover > 0 ? `+${formatMoney(env.rollover)}` : '$0'}</td>
        <td class="r">${formatMoney(env.spent)}</td>
        <td class="r" style="white-space:nowrap">${statusCell}</td>
      </tr>
    `;
  }).join('');

  const subRows = state.subscriptions.map((sub) => {
    const tag = sub.trimmed
      ? '<span class="badge badge-ok">Trimmed</span>'
      : sub.status === 'review' || sub.status === 'unused'
        ? '<span class="badge badge-warn">Review</span>'
        : '<span class="badge badge-neutral">Keep</span>';
    return `
      <label class="sub-row ${sub.trimmed ? 'trimmed' : ''}">
        <span class="bill-left">
          <input class="bill-check" type="checkbox" data-sub-trim="${sub.id}" ${sub.trimmed ? 'checked' : ''} aria-label="Trim ${escapeHtml(sub.name)}">
          <span><strong>${escapeHtml(sub.name)}</strong> <small style="color:var(--ink-muted)">(${formatMoney(sub.amount * 12)}/yr)</small></span>
        </span>
        <span class="bill-right">${tag}<span>${formatMoney(sub.amount)}/mo</span></span>
      </label>
    `;
  }).join('');

  const renderPayBox = (p) => `
    <div class="paycheck-box">
      <h3><span>${escapeHtml(p.label)}</span><span class="num">${formatMoney(p.income)}</span></h3>
      ${p.items.map((e) => `<div class="paycheck-row"><span>${escapeHtml(e.name)}</span><span>${formatMoney(e.planned)}</span></div>`).join('')}
      <div class="paycheck-row">
        <span>Unassigned Buffer</span>
        <span style="color:${p.buffer < 0 ? 'var(--terra)' : 'var(--emerald)'}">${formatMoney(p.buffer)}</span>
      </div>
    </div>
  `;

  const zeroBanner = summary.leftToAssign === 0
    ? '<span class="badge badge-ok">Zero-Based Balanced ($0 unassigned)</span>'
    : summary.leftToAssign > 0
      ? `<span class="badge badge-warn">${formatMoney(summary.leftToAssign)} unassigned</span>`
      : `<span class="badge badge-over">Over-assigned by ${formatMoney(Math.abs(summary.leftToAssign))}</span>`;

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Zero-Based Envelopes &amp; Paycheck Planner</h1>
        <p>Assign every dollar of ${formatMoney(summary.totalIncome)} take-home across both paychecks and audit recurring subscriptions.</p>
      </div>
      <div class="head-tools">
        ${zeroBanner}
        <button type="button" class="btn btn-primary" id="auto-balance-btn" ${summary.leftToAssign === 0 ? 'disabled' : ''}>Auto-Balance to Savings</button>
      </div>
    </section>

    <section class="grid-plan">
      <div class="card">
        <div class="card-head">
          <h2>Monthly Envelope Allocations (Live Edit)</h2>
          <small>Rollover carries unused funds from prior month</small>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Envelope</th>
              <th class="r">Assigned</th>
              <th class="r">Rollover</th>
              <th class="r">Spent</th>
              <th class="r">Available</th>
            </tr>
          </thead>
          <tbody>${tableRows}</tbody>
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
            <div>
              <h2>Recurring Subscription Audit</h2>
              <small>Active ${formatMoney(subs.activeMonthly)}/mo (${formatMoney(subs.activeAnnual)}/yr) · Check to trim</small>
            </div>
            <span class="badge badge-ok">Saves ${formatMoney(subs.trimmedAnnual)}/yr</span>
          </div>
          <div>${subRows}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Biweekly Paycheck Split</h2>
            <small>Balances mid-month bills &amp; savings</small>
          </div>
          <div class="paycheck-grid">
            ${renderPayBox(paychecks.p1)}
            ${renderPayBox(paychecks.p2)}
          </div>
          <div class="audit-bar" style="margin-top:7px">
            <span><strong>Prior-Month Rollover: +${formatMoney(summary.totalRollover)}</strong> · Trimmed subs free <strong>+${formatMoney(subs.trimmedMonthly)}/mo</strong></span>
            <a href="#/bills" style="font-weight:800;color:#0B5C47">Bills Calendar &rarr;</a>
          </div>
        </div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-env-plan]').forEach((input) => {
    input.addEventListener('change', () => {
      store.updateEnvelopePlan(input.getAttribute('data-env-plan'), input.value);
    });
  });
  root.querySelectorAll('[data-cover-env]').forEach((btn) => {
    btn.addEventListener('click', () => store.coverOverspend(btn.getAttribute('data-cover-env')));
  });
  root.querySelectorAll('[data-sub-trim]').forEach((cb) => {
    cb.addEventListener('change', () => store.toggleSubscriptionTrim(cb.getAttribute('data-sub-trim')));
  });
  root.querySelector('#auto-balance-btn')?.addEventListener('click', () => store.autoBalanceEnvelopes());
}
