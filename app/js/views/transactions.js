import { formatMoney } from '../math/cashflow-math.js';
import { exportTransactionsCsv } from '../data/portability.js';
import { escapeHtml } from '../charts/ledger-charts.js';

let searchQuery = '';
let filterEnvelope = 'all';
let filterType = 'all';

export function render(root, state, { store, openQuickAdd }) {
  const envMap = new Map(state.envelopes.map((e) => [e.id, e]));

  const filtered = state.transactions.filter((tx) => {
    if (filterType !== 'all' && tx.type !== filterType) return false;
    if (filterEnvelope !== 'all' && tx.envelopeId !== filterEnvelope) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const hay = `${tx.merchant} ${tx.note} ${tx.date} ${envMap.get(tx.envelopeId)?.name || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const filteredOutflow = filtered.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const filteredInflow = filtered.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  const rowsHtml = filtered.map((tx) => {
    const env = envMap.get(tx.envelopeId);
    const isInc = tx.type === 'income';
    return `
      <tr>
        <td class="num" style="white-space:nowrap">${escapeHtml(tx.date)}</td>
        <td>
          <strong>${escapeHtml(tx.merchant)}</strong>
          ${tx.note ? `<div style="font-size:0.73rem;color:var(--ink-muted)">${escapeHtml(tx.note)}</div>` : ''}
        </td>
        <td><span class="badge badge-neutral">${escapeHtml(isInc ? 'Household Income' : (env?.name || tx.envelopeId))}</span></td>
        <td class="r ${isInc ? 'amt-income' : 'amt-expense'}">${isInc ? '+' : '-'}${formatMoney(tx.amount, 2)}</td>
        <td class="r"><button type="button" class="btn btn-sm btn-ghost" data-del-tx="${tx.id}" aria-label="Delete transaction">Remove</button></td>
      </tr>
    `;
  }).join('');

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>${escapeHtml(state.monthLabel)} Transactions Ledger</h1>
        <p>${filtered.length} matching entries · Inflow <strong class="num">${formatMoney(filteredInflow, 2)}</strong> · Outflow <strong class="num">${formatMoney(filteredOutflow, 2)}</strong></p>
      </div>
      <div class="head-tools">
        <button type="button" class="btn btn-secondary" id="export-csv-btn">Export CSV</button>
        <button type="button" class="btn btn-primary" id="ledger-add-btn">+ Log Transaction</button>
      </div>
    </section>

    <div class="card">
      <div class="filter-bar">
        <input type="search" id="tx-search" placeholder="Search merchant, note, or date..." value="${escapeHtml(searchQuery)}">
        <select id="tx-filter-env" aria-label="Filter by envelope">
          <option value="all">All Envelopes</option>
          ${state.envelopes.map((e) => `<option value="${e.id}" ${filterEnvelope === e.id ? 'selected' : ''}>${escapeHtml(e.name)}</option>`).join('')}
        </select>
        <select id="tx-filter-type" aria-label="Filter by type">
          <option value="all" ${filterType === 'all' ? 'selected' : ''}>All Types</option>
          <option value="expense" ${filterType === 'expense' ? 'selected' : ''}>Expenses Only</option>
          <option value="income" ${filterType === 'income' ? 'selected' : ''}>Income Only</option>
        </select>
      </div>

      <div style="overflow-x:auto">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Payee &amp; Note</th>
              <th>Envelope</th>
              <th class="r">Amount</th>
              <th class="r">Action</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || '<tr><td colspan="5" style="text-align:center;color:var(--ink-muted);padding:18px">No transactions match this filter.</td></tr>'}
          </tbody>
        </table>
      </div>
    </div>
  `;

  const searchInput = root.querySelector('#tx-search');
  searchInput?.addEventListener('input', () => {
    searchQuery = searchInput.value;
    render(root, state, { store, openQuickAdd });
    const next = root.querySelector('#tx-search');
    if (next) { next.focus(); next.setSelectionRange(next.value.length, next.value.length); }
  });
  root.querySelector('#tx-filter-env')?.addEventListener('change', (e) => {
    filterEnvelope = e.target.value;
    render(root, state, { store, openQuickAdd });
  });
  root.querySelector('#tx-filter-type')?.addEventListener('change', (e) => {
    filterType = e.target.value;
    render(root, state, { store, openQuickAdd });
  });
  root.querySelector('#ledger-add-btn')?.addEventListener('click', () => openQuickAdd());
  root.querySelector('#export-csv-btn')?.addEventListener('click', () => {
    const blob = new Blob([exportTransactionsCsv(state)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tallymark-${state.monthKey}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  root.querySelectorAll('[data-del-tx]').forEach((btn) => {
    btn.addEventListener('click', () => store.deleteTransaction(btn.getAttribute('data-del-tx')));
  });
}
