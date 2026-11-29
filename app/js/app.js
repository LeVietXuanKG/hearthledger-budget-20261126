const ROUTES = {
  overview: { title: 'Overview', load: () => import('./views/overview.js') },
  plan: { title: 'Envelopes & Subscriptions', load: () => import('./views/planner.js') },
  transactions: { title: 'Transactions', load: () => import('./views/transactions.js') },
  bills: { title: 'Bills Calendar', load: () => import('./views/bills.js') },
  goals: { title: 'Goals & Debt', load: () => import('./views/goals.js') },
  reports: { title: 'Reports', load: () => import('./views/reports.js') },
};

const appRoot = document.getElementById('app');
const zeroPill = document.getElementById('zero-based-pill');
const brandSub = document.getElementById('brand-sub');

let storeApiPromise = null;
let renderToken = 0;

function getStoreApi() {
  if (!storeApiPromise) storeApiPromise = import('./store/budget-store.js');
  return storeApiPromise;
}

function parseHashRoute() {
  const clean = (location.hash || '#/').replace(/^#\/?/, '').split('?')[0].trim().toLowerCase();
  return ROUTES[clean] ? clean : 'overview';
}

function syncHeader(state, summary) {
  if (brandSub) brandSub.textContent = `Alvarez Household · ${state.shortMonth}`;
  if (zeroPill) {
    zeroPill.classList.remove('warn', 'over');
    if (summary.leftToAssign === 0) {
      zeroPill.textContent = 'Zero-Based · $0 left';
    } else if (summary.leftToAssign > 0) {
      zeroPill.classList.add('warn');
      zeroPill.textContent = `Assign ${summary.fmt(summary.leftToAssign)}`;
    } else {
      zeroPill.classList.add('over');
      zeroPill.textContent = `Over ${summary.fmt(Math.abs(summary.leftToAssign))}`;
    }
  }
  for (const btn of document.querySelectorAll('#month-switch [data-month]')) {
    btn.classList.toggle('active', btn.getAttribute('data-month') === state.monthKey);
  }
}

function syncNav(routeKey) {
  for (const link of document.querySelectorAll('[data-route]')) {
    const active = link.getAttribute('data-route') === routeKey;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

async function openQuickAdd(preselectEnvelopeId = null) {
  const [store, modal] = await Promise.all([getStoreApi(), import('./ui/expense-modal.js')]);
  modal.openExpenseModal(store, preselectEnvelopeId);
}

async function renderCurrentRoute() {
  const routeKey = parseHashRoute();
  syncNav(routeKey);
  const token = ++renderToken;

  const [store, viewMod] = await Promise.all([getStoreApi(), ROUTES[routeKey].load()]);
  if (token !== renderToken) return;

  const state = store.getActiveMonthState();
  const summary = store.getActiveSummary();
  syncHeader(state, summary);

  appRoot.innerHTML = '';
  viewMod.render(appRoot, state, { store, openQuickAdd });
  document.title = `${ROUTES[routeKey].title} — Tallymark`;
}

async function bootApp() {
  document.getElementById('open-quick-add')?.addEventListener('click', () => openQuickAdd());
  document.getElementById('month-switch')?.addEventListener('click', async (ev) => {
    const btn = ev.target.closest('[data-month]');
    if (!btn) return;
    const store = await getStoreApi();
    store.setActiveMonth(btn.getAttribute('data-month'));
  });
  window.addEventListener('hashchange', renderCurrentRoute);

  const store = await getStoreApi();
  store.subscribe(() => renderCurrentRoute());
  renderCurrentRoute();
}

bootApp();
