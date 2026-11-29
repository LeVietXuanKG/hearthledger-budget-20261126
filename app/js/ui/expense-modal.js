import { escapeHtml } from '../charts/ledger-charts.js';

let modalEl = null;

function ensureModal(store) {
  if (modalEl) return modalEl;
  const dialog = document.createElement('dialog');
  dialog.className = 'modal';
  dialog.id = 'expense-modal';
  dialog.setAttribute('aria-labelledby', 'expense-modal-title');
  dialog.innerHTML = `
    <form class="modal-card" id="expense-modal-form" method="dialog">
      <div class="modal-head">
        <h2 id="expense-modal-title">Record Household Transaction</h2>
        <button type="button" class="icon-btn" id="close-quick-add" aria-label="Close">&times;</button>
      </div>
      <div class="form-grid">
        <label class="field">
          <span>Type</span>
          <select name="type" id="tx-type">
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </label>
        <label class="field">
          <span>Date</span>
          <input type="date" name="date" id="tx-date" required>
        </label>
        <label class="field field-wide">
          <span>Payee / Description</span>
          <input type="text" name="merchant" id="tx-merchant" placeholder="e.g., New Seasons Weekly Groceries" required>
        </label>
        <label class="field">
          <span>Envelope</span>
          <select name="envelopeId" id="tx-envelope"></select>
        </label>
        <label class="field">
          <span>Amount (USD)</span>
          <input type="number" name="amount" id="tx-amount" min="0.01" step="0.01" placeholder="64.50" required>
        </label>
        <label class="field field-wide">
          <span>Household Note (optional)</span>
          <input type="text" name="note" id="tx-note" placeholder="Pantry restock + school lunches">
        </label>
      </div>
      <div class="modal-foot">
        <button type="button" class="btn btn-ghost" id="cancel-quick-add">Cancel</button>
        <button type="submit" class="btn btn-primary">Save to Ledger</button>
      </div>
    </form>
  `;
  document.body.appendChild(dialog);

  const form = dialog.querySelector('#expense-modal-form');
  dialog.querySelector('#close-quick-add')?.addEventListener('click', () => dialog.close());
  dialog.querySelector('#cancel-quick-add')?.addEventListener('click', () => dialog.close());
  form?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    store.addTransaction({
      type: fd.get('type'),
      date: fd.get('date'),
      merchant: fd.get('merchant'),
      envelopeId: fd.get('envelopeId'),
      amount,
      note: fd.get('note'),
    });
    form.reset();
    dialog.close();
  });

  modalEl = dialog;
  return dialog;
}

export function openExpenseModal(store, preselectEnvelopeId = null) {
  const dialog = ensureModal(store);
  const state = store.getActiveMonthState();
  const dateInput = dialog.querySelector('#tx-date');
  const envSelect = dialog.querySelector('#tx-envelope');

  if (dateInput) {
    dateInput.value = `${state.monthKey}-${String(state.todayDay).padStart(2, '0')}`;
  }
  if (envSelect) {
    envSelect.innerHTML = state.envelopes
      .map((e) => `<option value="${escapeHtml(e.id)}">${escapeHtml(e.name)}</option>`)
      .join('');
    if (preselectEnvelopeId && state.envelopes.some((e) => e.id === preselectEnvelopeId)) {
      envSelect.value = preselectEnvelopeId;
    }
  }
  if (typeof dialog.showModal === 'function') dialog.showModal();
  dialog.querySelector('#tx-merchant')?.focus();
}
