import {
  computeBudgetSummary,
  computeRule503020,
  formatMoney,
  resetDemoData,
} from '../store.js';
import { exportSnapshotJson, importSnapshotJson } from '../portability.js';
import { escapeHtml, renderMonthlyTrendSvg } from '../charts.js';

export function render(root, state) {
  const summary = computeBudgetSummary(state);
  const rule = computeRule503020(state);
  const avgSaved = state.history.reduce((s, r) => s + r.saved, 0) / state.history.length;
  const annualProjected = Math.round(avgSaved * 12);

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>6-Month Household Reports &amp; Local Backup</h1>
        <p>Average monthly wealth building: <strong class="num">${formatMoney(avgSaved)}/mo</strong> (${formatMoney(annualProjected)}/year projected)</p>
      </div>
      <div class="head-tools">
        <button type="button" class="btn btn-secondary" id="print-report-btn">Print Monthly Sheet</button>
        <button type="button" class="btn btn-secondary" id="export-json-btn">Download JSON Backup</button>
      </div>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <h2>Jun–Nov 2026 Cashflow &amp; Savings Rate Trend</h2>
          <small>Needs (cobalt) · Wants (coral) · Saved (teal)</small>
        </div>
        ${renderMonthlyTrendSvg(state.history)}
        <table class="plan-table" style="margin-top:10px">
          <thead>
            <tr><th>Month</th><th class="r">Income</th><th class="r">Needs</th><th class="r">Wants</th><th class="r">Saved + Debt</th><th class="r">Rate</th></tr>
          </thead>
          <tbody>
            ${state.history.map((r) => `
              <tr>
                <td><strong>${escapeHtml(r.month)} 2026</strong></td>
                <td class="r">${formatMoney(r.income)}</td>
                <td class="r">${formatMoney(r.needs)}</td>
                <td class="r">${formatMoney(r.wants)}</td>
                <td class="r" style="color:var(--teal);font-weight:700">${formatMoney(r.saved)}</td>
                <td class="r"><span class="badge badge-ok">${((r.saved / r.income) * 100).toFixed(1)}%</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>Household Budget Health Check</h2>
            <span class="badge badge-ok">Strong Standing</span>
          </div>
          <div class="rule-grid">
            <div class="rule-cell">
              <small>Needs (Goal &le;50%)</small>
              <strong>${rule.needs.pct.toFixed(1)}%</strong>
            </div>
            <div class="rule-cell">
              <small>Wants (Goal &le;30%)</small>
              <strong>${rule.wants.pct.toFixed(1)}%</strong>
            </div>
            <div class="rule-cell">
              <small>Savings (Goal &ge;20%)</small>
              <strong style="color:var(--teal)">${rule.savings.pct.toFixed(1)}%</strong>
            </div>
          </div>
          <p style="font-size:0.83rem;color:var(--ink-muted);margin:12px 0 0">
            Your core fixed obligations sit at <strong>${formatMoney(rule.needs.amount)}/mo</strong>, giving a
            <strong>${(state.goals[0].current / rule.needs.amount).toFixed(1)}-month</strong> cash emergency cushion.
            Keeping Wants at <strong>${formatMoney(rule.wants.amount)}</strong> frees <strong>${formatMoney(summary.savingsPlanned)}/mo</strong> for goals and accelerated debt payoff.
          </p>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Device Storage &amp; Data Portability</h2>
            <small>100% offline · zero servers</small>
          </div>
          <p style="font-size:0.82rem;color:var(--ink-muted);margin:0 0 12px">
            All envelopes, bills, goals, and transactions are stored locally in your browser. Export a snapshot anytime or restore from an existing JSON file.
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <label class="btn btn-secondary" style="cursor:pointer">
              Import JSON Backup
              <input type="file" id="import-json-input" accept=".json,application/json" hidden>
            </label>
            <button type="button" class="btn btn-ghost" id="reset-demo-btn">Reset Sample Household</button>
          </div>
          <div id="backup-msg" style="font-size:0.78rem;margin-top:8px;color:var(--teal)"></div>
        </div>
      </div>
    </section>
  `;

  root.querySelector('#print-report-btn')?.addEventListener('click', () => window.print());
  root.querySelector('#export-json-btn')?.addEventListener('click', () => {
    const blob = new Blob([exportSnapshotJson(state)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'tallymark-backup-2026-11.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  root.querySelector('#import-json-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const msg = root.querySelector('#backup-msg');
    try {
      importSnapshotJson(await file.text());
      if (msg) msg.textContent = 'Backup restored successfully.';
    } catch (err) {
      if (msg) { msg.style.color = 'var(--coral)'; msg.textContent = err.message; }
    }
  });
  root.querySelector('#reset-demo-btn')?.addEventListener('click', () => resetDemoData());
}
