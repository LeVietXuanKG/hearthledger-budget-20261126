import {
  addTransaction,
  computeBudgetSummary,
  formatMoney,
  getState,
  subscribe,
} from './store.js';
import { renderOverviewView } from './views/overview.js';

const ROUTES = {
  overview: { title: 'Overview', load: () => Promise.resolve({ render: renderOverviewView }) },
  plan: { title: 'Envelopes & Plan', load: () => import('./views/planner.js') },
  transactions: { title: 'Transactions', load: () => import('./views/transactions.js') },
  bills: { title: 'Bills Calendar', load: () => import('./views/bills.js') },
  goals: { title: 'Goals & Debt', load: () => import('./views/goals.js') },
  reports: { title: 'Reports', load: () => import('./views/reports.js') },
};

const appRoot = document.getElementById('app');
const zeroPill = document.getElementById('zero-based-pill');
const modal = document.getElementById('expense-modal');
const modalForm = document.getElementById('expense-modal-form');
const envSelect = document.getElementById('tx-envelope');

let activeRoute = 'overview';
let renderToken = 0;

function parseHashRoute() {
  const clean = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  return ROUTES[clean] ? clean : 'overview';
}

function updateHeaderStatus(state) {
  const summary = computeBudgetSummary(state);
  if (zeroPill) {
    zeroPill.classList.remove('warn', 'over');
    if (summary.leftToAssign === 0) {
      zeroPill.textContent = 'Zero-Based · $0 left';
    } else if (summary.leftToAssign > 0) {
      zeroPill.classList.add('warn');
      zeroPill.textContent = `Assign ${formatMoney(summary.leftToAssign)}`;
    } else {
      zeroPill.classList.add('over');
      zeroPill.textContent = `Over by ${formatMoney(Math.abs(summary.leftToAssign))}`;
    }
  }
  if (envSelect) {
    const prev = envSelect.value;
    envSelect.innerHTML = state.envelopes
      .map((e) => `<option value="${e.id}">${e.name}</option>`)
      .join('');
    if (prev && state.envelopes.some((e) => e.id === prev)) envSelect.value = prev;
  }
}

function syncActiveNav(routeKey) {
  for (const a of document.querySelectorAll('[data-route]')) {
    const isMatch = a.getAttribute('data-route') === routeKey;
    a.classList.toggle('active', isMatch);
    if (isMatch) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  }
}

export function openQuickAddModal(preselectEnvelopeId = null) {
  updateHeaderStatus(getState());
  if (preselectEnvelopeId && envSelect) envSelect.value = preselectEnvelopeId;
  if (modal && typeof modal.showModal === 'function') modal.showModal();
  const merch = document.getElementById('tx-merchant');
  if (merch) merch.focus();
}

async function renderCurrentRoute() {
  const routeKey = parseHashRoute();
  activeRoute = routeKey;
  syncActiveNav(routeKey);
  const state = getState();
  updateHeaderStatus(state);

  const token = ++renderToken;
  const entry = ROUTES[routeKey];
  const mod = await entry.load();
  if (token !== renderToken) return;

  const renderFn = mod.render || mod.default;
  appRoot.innerHTML = '';
  renderFn(appRoot, state, { openQuickAddModal });
  document.title = `${entry.title} — Hearthledger`;
}

function wireGlobalControls() {
  document.getElementById('open-quick-add')?.addEventListener('click', () => openQuickAddModal());
  document.getElementById('close-quick-add')?.addEventListener('click', () => modal?.close());
  document.getElementById('cancel-quick-add')?.addEventListener('click', () => modal?.close());

  modalForm?.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(modalForm);
    const amount = Number(fd.get('amount'));
    if (!Number.isFinite(amount) || amount <= 0) return;
    addTransaction({
      type: fd.get('type'),
      date: fd.get('date'),
      merchant: fd.get('merchant'),
      envelopeId: fd.get('envelopeId'),
      amount,
      note: fd.get('note'),
    });
    modalForm.reset();
    const dateInput = document.getElementById('tx-date');
    if (dateInput) dateInput.value = '2026-11-18';
    modal?.close();
  });

  window.addEventListener('hashchange', renderCurrentRoute);
  subscribe(() => {
    updateHeaderStatus(getState());
    renderCurrentRoute();
  });
}

wireGlobalControls();
renderCurrentRoute();
