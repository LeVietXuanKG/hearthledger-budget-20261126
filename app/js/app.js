// Tallymark application shell, deep pine-obsidian masthead, 12-month switcher & lazy domain router.
const ROUTES = {
  overview: { title: 'Cashflow Desk', fn: 'renderOverviewDesk', load: () => import('./views/overview.js') },
  plan: { title: 'Envelopes & Subscriptions', fn: 'renderEnvelopesPlanner', load: () => import('./views/planner.js') },
  transactions: { title: 'Transactions Ledger', fn: 'renderTransactionsLedger', load: () => import('./views/transactions.js') },
  bills: { title: 'Bills Calendar', fn: 'renderBillsCalendar', load: () => import('./views/bills.js') },
  goals: { title: 'Goals & Debt Simulator', fn: 'renderGoalsAndDebt', load: () => import('./views/goals.js') },
  reports: { title: '12-Month Reports & Audit', fn: 'renderAnnualReports', load: () => import('./views/reports.js') },
};

const MONTHS_LIST = [
  ['2026-01', 'Jan 2026'], ['2026-02', 'Feb 2026'], ['2026-03', 'Mar 2026'], ['2026-04', 'Apr 2026'],
  ['2026-05', 'May 2026'], ['2026-06', 'Jun 2026'], ['2026-07', 'Jul 2026'], ['2026-08', 'Aug 2026'],
  ['2026-09', 'Sep 2026'], ['2026-10', 'Oct 2026'], ['2026-11', 'Nov 2026'], ['2026-12', 'Dec 2026'],
];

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

function renderShellChrome() {
  const host = document.getElementById('tallymark-root');
  if (!host) return;
  host.innerHTML = `
    <header class="topbar" id="topbar">
      <div class="topbar-accent"></div>
      <div class="topbar-inner">
        <a class="brand" href="#/" aria-label="Tallymark home">
          <svg class="brand-mark" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
            <rect x="1.5" y="1.5" width="29" height="29" rx="7.5" fill="#183D30" stroke="#34725C"/>
            <path d="M9.5 10v12M16 10v12M22.5 10v12" stroke="#F8FAFC" stroke-width="2.4" stroke-linecap="round"/>
            <path d="M7.5 21.5L24.5 10.5" stroke="#E3A02E" stroke-width="2.6" stroke-linecap="round"/>
          </svg>
          <span class="brand-text">
            <strong>Tallymark</strong>
            <small id="brand-sub">Alvarez Household · Nov 2026</small>
          </span>
        </a>

        <nav class="main-nav" id="main-nav" aria-label="Primary sections">
          <a href="#/" data-route="overview">Overview</a>
          <a href="#/plan" data-route="plan">Envelopes</a>
          <a href="#/transactions" data-route="transactions">Ledger</a>
          <a href="#/bills" data-route="bills">Bills</a>
          <a href="#/goals" data-route="goals">Goals &amp; Debt</a>
          <a href="#/reports" data-route="reports">Reports</a>
        </nav>

        <div class="topbar-actions">
          <select class="month-select" id="month-select" aria-label="Select budget month">
            ${MONTHS_LIST.map(([k, lbl]) => `<option value="${k}" ${k === '2026-11' ? 'selected' : ''}>${lbl}</option>`).join('')}
          </select>
          <span class="zero-pill" id="zero-based-pill">Zero-Based · $0 left</span>
          <button type="button" class="btn btn-accent" id="open-quick-add">+ Log Expense</button>
        </div>
      </div>
    </header>

    <main class="shell" id="app" tabindex="-1"></main>

    <nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation">
      <a href="#/" data-route="overview"><span>Home</span></a>
      <a href="#/plan" data-route="plan"><span>Plan</span></a>
      <a href="#/transactions" data-route="transactions"><span>Ledger</span></a>
      <a href="#/bills" data-route="bills"><span>Bills</span></a>
      <a href="#/goals" data-route="goals"><span>Debt</span></a>
      <a href="#/reports" data-route="reports"><span>Reports</span></a>
    </nav>

    <footer class="site-footer">
      <span>Tallymark · Local-first 12-month household ledger · 100% offline on this device · Zero servers</span>
      <span class="footer-links">
        <a href="#/plan">Envelopes &amp; Subs</a>
        <a href="#/transactions">310 Entries CSV</a>
        <a href="#/bills">Bills Calendar</a>
        <a href="#/goals">Debt Simulator</a>
        <a href="#/reports">12-Mo Audit &amp; JSON</a>
      </span>
    </footer>
  `;
}

function syncHeader(state, summary) {
  const brandSub = document.getElementById('brand-sub');
  const zeroPill = document.getElementById('zero-based-pill');
  const monthSel = document.getElementById('month-select');
  if (brandSub) brandSub.textContent = `Alvarez Household · ${state.shortMonth}`;
  if (monthSel && monthSel.value !== state.monthKey) monthSel.value = state.monthKey;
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
  window.__shotReady = false;
  const routeKey = parseHashRoute();
  syncNav(routeKey);
  const token = ++renderToken;

  const [store, viewMod] = await Promise.all([getStoreApi(), ROUTES[routeKey].load()]);
  if (token !== renderToken) return;

  const state = store.getActiveMonthState();
  const summary = store.getActiveSummary();
  syncHeader(state, summary);

  const appRoot = document.getElementById('app');
  if (!appRoot) return;
  appRoot.innerHTML = '';
  const fn = viewMod[ROUTES[routeKey].fn] || viewMod.render;
  fn(appRoot, state, { store, openQuickAdd });
  document.title = `${ROUTES[routeKey].title} — Tallymark`;
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

export async function mountTallymarkApp() {
  renderShellChrome();
  document.getElementById('open-quick-add')?.addEventListener('click', () => openQuickAdd());
  document.getElementById('month-select')?.addEventListener('change', async (ev) => {
    const store = await getStoreApi();
    store.setActiveMonth(ev.target.value);
  });
  window.addEventListener('hashchange', renderCurrentRoute);

  const store = await getStoreApi();
  store.subscribe(() => renderCurrentRoute());
  await renderCurrentRoute();
}
