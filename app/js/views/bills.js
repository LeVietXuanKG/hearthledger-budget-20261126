import {
  DAYS_IN_MONTH,
  TODAY_DAY,
  formatMoney,
  toggleBillPaid,
} from '../store.js';
import { escapeHtml } from '../charts.js';

export function render(root, state) {
  const paidBills = state.bills.filter((b) => b.paid);
  const unpaidBills = state.bills.filter((b) => !b.paid);
  const totalBills = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paidBills.reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaidBills.reduce((s, b) => s + b.amount, 0);

  // Nov 1, 2026 is a Sunday (offset 0)
  const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const calCells = [];
  for (let d = 1; d <= DAYS_IN_MONTH; d++) {
    const dayBills = state.bills.filter((b) => b.dueDay === d);
    const isPayday = d === 1 || d === 15;
    const pills = [
      isPayday ? `<div class="cal-pill pay">+$3,925 Payday</div>` : '',
      ...dayBills.map((b) => `<div class="cal-pill bill ${b.paid ? 'paid' : ''}" title="${escapeHtml(b.name)} ${formatMoney(b.amount)}">${escapeHtml(b.name.split(' ')[0])} ${formatMoney(b.amount)}</div>`),
    ].join('');
    calCells.push(`
      <div class="cal-cell ${d === TODAY_DAY ? 'today' : ''}">
        <div class="cal-day"><span>${d}</span>${d === TODAY_DAY ? '<span style="color:var(--spruce)">Today</span>' : ''}</div>
        ${pills}
      </div>
    `);
  }

  const checklistHtml = [...state.bills]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((bill) => `
      <label class="bill-item ${bill.paid ? 'paid' : ''}">
        <span class="bill-left">
          <input class="bill-check" type="checkbox" data-bill-id="${bill.id}" ${bill.paid ? 'checked' : ''}>
          <span class="bill-meta">
            <strong>${escapeHtml(bill.name)}</strong>
            <small>Nov ${bill.dueDay} · ${bill.autopay ? 'Autopay enabled' : 'Manual payment needed'}</small>
          </span>
        </span>
        <span class="bill-right">
          <span class="badge ${bill.paid ? 'badge-ok' : 'badge-warn'}">${bill.paid ? 'Paid' : 'Due'}</span>
          <span>${formatMoney(bill.amount)}</span>
        </span>
      </label>
    `).join('');

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>November 2026 Bills &amp; Payday Calendar</h1>
        <p>${paidBills.length} of ${state.bills.length} recurring bills paid (${formatMoney(paidTotal)} of ${formatMoney(totalBills)}) · ${formatMoney(unpaidTotal)} remaining</p>
      </div>
      <div class="head-tools">
        <span class="badge badge-ok">Paydays: Nov 1 &amp; Nov 15</span>
        <span class="badge badge-warn">Due Remaining: ${formatMoney(unpaidTotal)}</span>
      </div>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <h2>Monthly Due-Date Grid</h2>
          <small>Highlight shows Day ${TODAY_DAY}</small>
        </div>
        <div class="cal-grid">
          ${dows.map((d) => `<div class="cal-dow">${d}</div>`).join('')}
          ${calCells.join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h2>Recurring Bill Checklist</h2>
          <small>Click checkbox to mark paid</small>
        </div>
        <div class="bill-list">${checklistHtml}</div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-bill-id]').forEach((cb) => {
    cb.addEventListener('change', () => toggleBillPaid(cb.getAttribute('data-bill-id')));
  });
}
