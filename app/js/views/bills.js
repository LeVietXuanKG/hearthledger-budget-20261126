import { formatMoney } from '../math/cashflow-math.js';
import { escapeHtml } from '../charts/ledger-charts.js';

export function renderBillsCalendar(root, state, { store }) {
  const paidBills = state.bills.filter((b) => b.paid);
  const unpaidBills = state.bills.filter((b) => !b.paid);
  const totalBills = state.bills.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paidBills.reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaidBills.reduce((s, b) => s + b.amount, 0);
  const mShort = state.shortMonth.split(' ')[0];
  const p1 = state.incomes.filter((i) => i.day <= 14).reduce((s, i) => s + i.amount, 0);

  const dows = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const calCells = [];
  for (let pad = 0; pad < (state.firstWeekday || 0); pad++) {
    calCells.push('<div class="cal-cell" style="opacity:0.35"></div>');
  }
  for (let d = 1; d <= state.daysInMonth; d++) {
    const dayBills = state.bills.filter((b) => b.dueDay === d);
    const isPayday = d === 1 || d === 15;
    const pills = [
      isPayday ? `<div class="cal-pill pay">+${formatMoney(p1)} Payday</div>` : '',
      ...dayBills.map((b) => `<div class="cal-pill bill ${b.paid ? 'paid' : ''}" title="${escapeHtml(b.name)} ${formatMoney(b.amount)}">${escapeHtml(b.name.split(' ')[0])} ${formatMoney(b.amount)}</div>`),
    ].join('');
    calCells.push(`
      <div class="cal-cell ${d === state.todayDay ? 'today' : ''}">
        <div class="cal-day"><span>${d}</span>${d === state.todayDay ? '<span style="color:var(--pine)">Today</span>' : ''}</div>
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
            <small>${escapeHtml(mShort)} ${bill.dueDay} · ${bill.autopay ? 'Autopay enabled' : 'Manual payment needed'}</small>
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
        <h1>${escapeHtml(state.monthLabel)} Bills &amp; Payday Calendar</h1>
        <p>${paidBills.length} of ${state.bills.length} recurring bills paid (${formatMoney(paidTotal)} of ${formatMoney(totalBills)}) · ${formatMoney(unpaidTotal)} remaining</p>
      </div>
      <div class="head-tools">
        <span class="badge badge-ok">Paydays: ${escapeHtml(mShort)} 1 &amp; 15</span>
        <span class="badge badge-warn">Due Remaining: ${formatMoney(unpaidTotal)}</span>
      </div>
    </section>

    <section class="grid-main">
      <div class="card">
        <div class="card-head">
          <h2>Monthly Due-Date Grid</h2>
          <small>Highlight shows Day ${state.todayDay}</small>
        </div>
        <div class="cal-grid">
          ${dows.map((d) => `<div class="cal-dow">${d}</div>`).join('')}
          ${calCells.join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h2>Recurring Bill Checklist</h2>
          <small>Check off to update Safe to Spend</small>
        </div>
        <div class="bill-list">${checklistHtml}</div>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-bill-id]').forEach((cb) => {
    cb.addEventListener('change', () => store.toggleBillPaid(cb.getAttribute('data-bill-id')));
  });
}
