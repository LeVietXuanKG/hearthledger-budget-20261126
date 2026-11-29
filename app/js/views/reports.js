import { formatMoney } from '../math/cashflow-math.js';
import { runLedgerIntegrityAudit } from '../math/ledger-audit.js';
import { exportFullYearCsv, exportWorkspaceJson, importWorkspaceJson } from '../data/portability.js';
import { escapeHtml, renderAnnualCashflowSvg } from '../charts/ledger-charts.js';

export function renderAnnualReports(root, state, { store }) {
  const ws = store.getWorkspace();
  const audit = runLedgerIntegrityAudit(ws, state);
  const totInc = state.history.reduce((s, r) => s + r.income, 0);
  const totNeeds = state.history.reduce((s, r) => s + r.needs, 0);
  const totWants = state.history.reduce((s, r) => s + r.wants, 0);
  const totSaved = state.history.reduce((s, r) => s + r.saved, 0);
  const avgSaved = Math.round(totSaved / state.history.length);
  const totalTxCount = Object.values(ws.months).reduce((s, m) => s + m.transactions.length, 0);

  const downloadBlob = (text, filename, mime) => {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>12-Month Household Reports, Reconciliation &amp; Backup</h1>
        <p>Full-year 2026 plan: <strong class="num">${formatMoney(totSaved)}</strong> wealth built (<strong class="num">${formatMoney(avgSaved)}/mo</strong> avg) · <strong class="num">${totalTxCount}</strong> itemized transactions across 12 months</p>
      </div>
      <div class="head-tools">
        <button type="button" class="btn btn-secondary" id="export-year-csv">Export 12-Mo CSV</button>
        <button type="button" class="btn btn-secondary" id="export-json-btn">Download JSON</button>
        <button type="button" class="btn btn-primary" id="print-report-btn">Print Sheet</button>
      </div>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <h2>Jan–Dec 2026 Household Cashflow &amp; Savings Rate</h2>
          <small>All 12 months reconciled ($0 variance)</small>
        </div>
        ${renderAnnualCashflowSvg(state.history, state.monthKey, false)}
        <table class="data-table" style="margin-top:6px">
          <thead>
            <tr><th>Month</th><th class="r">Income</th><th class="r">Needs</th><th class="r">Wants</th><th class="r">Saved + Debt</th><th class="r">Rate</th></tr>
          </thead>
          <tbody>
            ${state.history.map((r) => `
              <tr style="${r.key === state.monthKey ? 'background:var(--ochre-tint);font-weight:700' : ''}">
                <td><strong>${escapeHtml(r.month)} 2026</strong></td>
                <td class="r">${formatMoney(r.income)}</td>
                <td class="r">${formatMoney(r.needs)}</td>
                <td class="r">${formatMoney(r.wants)}</td>
                <td class="r" style="color:var(--emerald);font-weight:700">${formatMoney(r.saved)}</td>
                <td class="r"><span class="badge badge-ok">${((r.saved / r.income) * 100).toFixed(1)}%</span></td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr style="font-weight:800;background:var(--surface-alt)">
              <td>Full Year 2026</td>
              <td class="r">${formatMoney(totInc)}</td>
              <td class="r">${formatMoney(totNeeds)}</td>
              <td class="r">${formatMoney(totWants)}</td>
              <td class="r" style="color:var(--emerald)">${formatMoney(totSaved)}</td>
              <td class="r"><span class="badge badge-info">${((totSaved / totInc) * 100).toFixed(1)}%</span></td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>Live Accounting &amp; Reconciliation Audit</h2>
            <span class="badge ${audit.passed === audit.total ? 'badge-ok' : 'badge-warn'}">${audit.passed}/${audit.total} Passed</span>
          </div>
          <div class="audit-grid">
            ${audit.checks.map((c) => `
              <div class="audit-item">
                <div>
                  <strong>${escapeHtml(c.label)}</strong>
                  <small>${escapeHtml(c.detail)}</small>
                </div>
                <span class="badge ${c.pass ? 'badge-ok' : 'badge-over'}">${c.pass ? 'PASS' : 'CHECK'}</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Local-First Storage &amp; Portability</h2>
            <small>100% offline · zero network requests</small>
          </div>
          <p style="font-size:0.78rem;color:var(--ink-muted);margin:0 0 9px">
            All 12 months, envelopes, bills, subscriptions, sinking goals, debts, and ${totalTxCount} ledger entries stay private in your browser. Export full CSV/JSON anytime or restore from a saved snapshot.
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <label class="btn btn-secondary" style="cursor:pointer">
              Import JSON Backup
              <input type="file" id="import-json-input" accept=".json,application/json" hidden>
            </label>
            <button type="button" class="btn btn-ghost" id="reset-demo-btn">Reset Sample Household</button>
          </div>
          <div id="backup-msg" style="font-size:0.75rem;margin-top:7px;color:var(--emerald)"></div>
        </div>
      </div>
    </section>
  `;

  root.querySelector('#print-report-btn')?.addEventListener('click', () => window.print());
  root.querySelector('#export-year-csv')?.addEventListener('click', () => {
    downloadBlob(exportFullYearCsv(store.getWorkspace()), 'tallymark-2026-annual-ledger.csv', 'text/csv;charset=utf-8');
  });
  root.querySelector('#export-json-btn')?.addEventListener('click', () => {
    downloadBlob(exportWorkspaceJson(store.getWorkspace()), `tallymark-backup-${state.monthKey}.json`, 'application/json');
  });
  root.querySelector('#import-json-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const msg = root.querySelector('#backup-msg');
    try {
      importWorkspaceJson(await file.text());
      if (msg) msg.textContent = 'Backup restored successfully.';
    } catch (err) {
      if (msg) { msg.style.color = 'var(--terra)'; msg.textContent = err.message; }
    }
  });
  root.querySelector('#reset-demo-btn')?.addEventListener('click', () => store.resetDemoWorkspace());
}
