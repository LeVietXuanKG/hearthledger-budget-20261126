const STORAGE_KEY = 'hearthledger_state_v1';

export const HOUSEHOLD_MONTH = '2026-11';
export const TODAY_DAY = 18;
export const DAYS_IN_MONTH = 30;

export const INITIAL_STATE = {
  householdName: 'Maya & David Chen',
  monthLabel: 'November 2026',
  incomes: [
    { id: 'inc-1', name: 'Maya Salary (Biweekly #1)', day: 1, amount: 2425, owner: 'Maya' },
    { id: 'inc-2', name: 'David Salary (Biweekly #1)', day: 1, amount: 1500, owner: 'David' },
    { id: 'inc-3', name: 'Maya Salary (Biweekly #2)', day: 15, amount: 2425, owner: 'Maya' },
    { id: 'inc-4', name: 'David Salary (Biweekly #2)', day: 15, amount: 1500, owner: 'David' },
  ],
  envelopes: [
    { id: 'housing', name: 'Mortgage & Property Tax', bucket: 'needs', planned: 2150, rollover: 0, color: '#14453D', paycheck: 1 },
    { id: 'groceries', name: 'Groceries & Market', bucket: 'needs', planned: 760, rollover: 42, color: '#2D7A5E', paycheck: 1 },
    { id: 'utilities', name: 'Utilities, Fiber & Water', bucket: 'needs', planned: 395, rollover: 18, color: '#3B8A72', paycheck: 1 },
    { id: 'childcare', name: 'Childcare & School', bucket: 'needs', planned: 620, rollover: 0, color: '#325C7D', paycheck: 1 },
    { id: 'transit', name: 'Auto Fuel, Transit & Ins.', bucket: 'needs', planned: 420, rollover: 35, color: '#537A96', paycheck: 2 },
    { id: 'dining', name: 'Dining Out & Coffee', bucket: 'wants', planned: 340, rollover: 0, color: '#C8553D', paycheck: 2 },
    { id: 'family', name: 'Kids Activities & Home', bucket: 'wants', planned: 425, rollover: 50, color: '#D47B46', paycheck: 2 },
    { id: 'personal', name: 'Subscriptions & Personal', bucket: 'wants', planned: 280, rollover: 0, color: '#A6634B', paycheck: 2 },
    { id: 'savings', name: 'Emergency & Sinking Funds', bucket: 'savings', planned: 1460, rollover: 0, color: '#B57D24', paycheck: 2 },
    { id: 'debt', name: 'Debt Payoff & Roth Extra', bucket: 'savings', planned: 1000, rollover: 0, color: '#8C621B', paycheck: 2 },
  ],
  bills: [
    { id: 'b1', name: 'First Oak Mortgage', envelopeId: 'housing', dueDay: 1, amount: 2150, autopay: true, paid: true },
    { id: 'b2', name: 'BrightSteps Afterschool', envelopeId: 'childcare', dueDay: 3, amount: 540, autopay: true, paid: true },
    { id: 'b3', name: 'City Water & Recycling', envelopeId: 'utilities', dueDay: 8, amount: 74, autopay: true, paid: true },
    { id: 'b4', name: 'Auto Loan Payment (Min)', envelopeId: 'debt', dueDay: 12, amount: 340, autopay: true, paid: true },
    { id: 'b5', name: 'Family Mobile Plan', envelopeId: 'utilities', dueDay: 14, amount: 88, autopay: true, paid: true },
    { id: 'b6', name: 'Student Loan Minimum', envelopeId: 'debt', dueDay: 16, amount: 185, autopay: true, paid: true },
    { id: 'b7', name: 'Regional Electric & Gas', envelopeId: 'utilities', dueDay: 21, amount: 138, autopay: false, paid: false },
    { id: 'b8', name: 'Fiber Home Internet', envelopeId: 'utilities', dueDay: 24, amount: 65, autopay: true, paid: false },
    { id: 'b9', name: 'Auto & Home Insurance', envelopeId: 'transit', dueDay: 26, amount: 152, autopay: true, paid: false },
    { id: 'b10', name: 'Store Card Payoff + Extra', envelopeId: 'debt', dueDay: 28, amount: 475, autopay: false, paid: false },
  ],
  transactions: [
    { id: 't1', date: '2026-11-01', type: 'income', merchant: 'Northstar Labs Payroll (Maya)', envelopeId: 'housing', amount: 2425.00, note: 'Paycheck 1 net deposit' },
    { id: 't2', date: '2026-11-01', type: 'income', merchant: 'Civic Health Payroll (David)', envelopeId: 'housing', amount: 1500.00, note: 'Paycheck 1 net deposit' },
    { id: 't3', date: '2026-11-01', type: 'expense', merchant: 'First Oak Mortgage', envelopeId: 'housing', amount: 2150.00, note: 'Principal, interest & escrow' },
    { id: 't4', date: '2026-11-02', type: 'expense', merchant: 'Alder Market Groceries', envelopeId: 'groceries', amount: 168.40, note: 'Weekly produce, oats & dairy' },
    { id: 't5', date: '2026-11-03', type: 'expense', merchant: 'BrightSteps Afterschool', envelopeId: 'childcare', amount: 540.00, note: 'November tuition for Leo' },
    { id: 't6', date: '2026-11-04', type: 'expense', merchant: 'Hearthstone Bakery & Cafe', envelopeId: 'dining', amount: 24.80, note: 'Morning pastries & coffee' },
    { id: 't7', date: '2026-11-05', type: 'expense', merchant: 'Greenway Fuel Station', envelopeId: 'transit', amount: 54.20, note: 'Full tank unleaded' },
    { id: 't8', date: '2026-11-06', type: 'expense', merchant: 'High-Yield Emergency Transfer', envelopeId: 'savings', amount: 745.00, note: 'Paycheck 1 automatic savings' },
    { id: 't9', date: '2026-11-07', type: 'expense', merchant: 'Saturday Farmers Co-op', envelopeId: 'groceries', amount: 89.15, note: 'Apples, squash, sourdough & eggs' },
    { id: 't10', date: '2026-11-08', type: 'expense', merchant: 'City Water & Recycling', envelopeId: 'utilities', amount: 74.00, note: 'Monthly municipal utility' },
    { id: 't11', date: '2026-11-09', type: 'expense', merchant: 'Cedar Hardware & Garden', envelopeId: 'family', amount: 64.50, note: 'Weatherstripping & furnace filters' },
    { id: 't12', date: '2026-11-10', type: 'expense', merchant: 'Sora Noodle House', envelopeId: 'dining', amount: 72.40, note: 'Family Friday dinner' },
    { id: 't13', date: '2026-11-11', type: 'expense', merchant: 'Youth Soccer Winter League', envelopeId: 'family', amount: 115.00, note: 'Leo winter registration' },
    { id: 't14', date: '2026-11-12', type: 'expense', merchant: 'Cascade Credit Auto Loan', envelopeId: 'debt', amount: 340.00, note: 'Scheduled monthly payment' },
    { id: 't15', date: '2026-11-12', type: 'expense', merchant: 'Alder Market Groceries', envelopeId: 'groceries', amount: 154.90, note: 'Mid-month pantry & meats' },
    { id: 't16', date: '2026-11-13', type: 'expense', merchant: 'Cloud Storage & Music Bundle', envelopeId: 'personal', amount: 29.99, note: 'Shared family plan' },
    { id: 't17', date: '2026-11-14', type: 'expense', merchant: 'Family Mobile Plan', envelopeId: 'utilities', amount: 88.00, note: 'Two lines unlimited' },
    { id: 't18', date: '2026-11-14', type: 'expense', merchant: 'Metro Rail Pass Reload', envelopeId: 'transit', amount: 68.00, note: 'Commuter card auto-topup' },
    { id: 't19', date: '2026-11-15', type: 'income', merchant: 'Northstar Labs Payroll (Maya)', envelopeId: 'housing', amount: 2425.00, note: 'Paycheck 2 net deposit' },
    { id: 't20', date: '2026-11-15', type: 'income', merchant: 'Civic Health Payroll (David)', envelopeId: 'housing', amount: 1500.00, note: 'Paycheck 2 net deposit' },
    { id: 't21', date: '2026-11-15', type: 'expense', merchant: 'High-Yield Sinking Funds', envelopeId: 'savings', amount: 520.00, note: 'Roof repair + summer travel' },
    { id: 't22', date: '2026-11-16', type: 'expense', merchant: 'Federal Student Loan Servicer', envelopeId: 'debt', amount: 185.00, note: 'Monthly loan autopay' },
    { id: 't23', date: '2026-11-16', type: 'expense', merchant: 'Neighborhood Pizzeria', envelopeId: 'dining', amount: 58.60, note: 'Post-game dinner' },
    { id: 't24', date: '2026-11-17', type: 'expense', merchant: 'Alder Market Groceries', envelopeId: 'groceries', amount: 141.35, note: 'Thanksgiving prep ingredients' },
    { id: 't25', date: '2026-11-17', type: 'expense', merchant: 'Bramble Bookshop & Gifts', envelopeId: 'personal', amount: 84.00, note: 'Early holiday books for family' },
    { id: 't26', date: '2026-11-18', type: 'expense', merchant: 'Elm Street Coffee & Lunch', envelopeId: 'dining', amount: 212.20, note: 'Anniversary dinner & weekday coffees' },
    { id: 't27', date: '2026-11-18', type: 'expense', merchant: 'School Field Trip & Supplies', envelopeId: 'childcare', amount: 42.00, note: 'Science museum pass' },
  ],
  goals: [
    { id: 'g1', name: '6-Month Emergency Runway', current: 21400, target: 26070, monthly: 650, due: 'Jul 2027', color: '#14453D', note: 'Liquid high-yield cash reserve for core Needs' },
    { id: 'g2', name: 'Roof & HVAC Sinking Fund', current: 4650, target: 8500, monthly: 380, due: 'Oct 2027', color: '#325C7D', note: 'Preventive home maintenance reserve' },
    { id: 'g3', name: 'Summer Coast Family Trip', current: 2850, target: 4200, monthly: 280, due: 'Jun 2027', color: '#B57D24', note: 'Cabin rental, ferry & dining paid in cash' },
    { id: 'g4', name: 'Holiday Gifts & Hosting', current: 740, target: 950, monthly: 150, due: 'Dec 2026', color: '#C8553D', note: 'Zero credit-card carryover in January' },
  ],
  debts: [
    { id: 'd1', name: 'Home Furnishings Card', balance: 1650, apr: 21.9, minPay: 75, color: '#C8553D' },
    { id: 'd2', name: '2023 Hybrid Auto Loan', balance: 11400, apr: 5.9, minPay: 340, color: '#B57D24' },
    { id: 'd3', name: 'Graduate Student Loan', balance: 8900, apr: 4.5, minPay: 185, color: '#325C7D' },
  ],
  debtStrategy: 'avalanche',
  debtExtraMonthly: 350,
  history: [
    { month: 'Jun', income: 7650, needs: 4180, wants: 1320, saved: 2150 },
    { month: 'Jul', income: 7650, needs: 4290, wants: 1410, saved: 1950 },
    { month: 'Aug', income: 7850, needs: 4240, wants: 1260, saved: 2350 },
    { month: 'Sep', income: 7850, needs: 4310, wants: 1190, saved: 2350 },
    { month: 'Oct', income: 7850, needs: 4265, wants: 1155, saved: 2430 },
    { month: 'Nov', income: 7850, needs: 4315, wants: 1045, saved: 2490 },
  ],
};

let currentState = loadState();
const listeners = new Set();

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(INITIAL_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.envelopes) || !Array.isArray(parsed.transactions)) {
      return clone(INITIAL_STATE);
    }
    return parsed;
  } catch {
    return clone(INITIAL_STATE);
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentState));
  } catch {
    // Storage quota or private browsing mode
  }
  for (const fn of listeners) fn(currentState);
}

export function getState() {
  return currentState;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function formatMoney(value, decimals = 0) {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(Number(value) || 0);
  return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function computeBudgetSummary(state = currentState) {
  const totalIncome = state.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const spentByEnv = new Map();
  let actualIncome = 0;
  let totalSpent = 0;

  for (const tx of state.transactions) {
    const amt = Number(tx.amount || 0);
    if (tx.type === 'income') {
      actualIncome += amt;
    } else {
      totalSpent += amt;
      spentByEnv.set(tx.envelopeId, (spentByEnv.get(tx.envelopeId) || 0) + amt);
    }
  }

  let totalPlanned = 0;
  let totalRollover = 0;
  let savingsPlanned = 0;
  let savingsFunded = 0;
  let overBudgetCount = 0;

  const envelopes = state.envelopes.map((env) => {
    const planned = Number(env.planned || 0);
    const rollover = Number(env.rollover || 0);
    const available = planned + rollover;
    const spent = spentByEnv.get(env.id) || 0;
    const remaining = available - spent;
    const pct = available > 0 ? (spent / available) * 100 : 0;
    totalPlanned += planned;
    totalRollover += rollover;
    if (env.bucket === 'savings') {
      savingsPlanned += planned;
      savingsFunded += spent;
    }
    if (remaining < 0) overBudgetCount++;
    return { ...env, available, spent, remaining, pct };
  });

  const leftToAssign = totalIncome - totalPlanned;
  const upcomingBills = state.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const upcomingBillsTotal = upcomingBills.reduce((s, b) => s + Number(b.amount || 0), 0);
  const savingsRate = totalIncome > 0 ? (savingsPlanned / totalIncome) * 100 : 0;
  const pacePct = (TODAY_DAY / DAYS_IN_MONTH) * 100;

  return {
    totalIncome,
    actualIncome,
    totalPlanned,
    totalRollover,
    leftToAssign,
    totalSpent,
    remainingCash: totalIncome + totalRollover - totalSpent,
    savingsPlanned,
    savingsFunded,
    savingsRate,
    overBudgetCount,
    upcomingBills,
    upcomingBillsTotal,
    pacePct,
    envelopes,
  };
}

export function computeRule503020(state = currentState) {
  const summary = computeBudgetSummary(state);
  const totals = { needs: 0, wants: 0, savings: 0 };
  for (const env of summary.envelopes) {
    if (totals[env.bucket] !== undefined) totals[env.bucket] += env.planned;
  }
  const base = Math.max(1, summary.totalIncome);
  return {
    needs: { amount: totals.needs, pct: (totals.needs / base) * 100, target: 50 },
    wants: { amount: totals.wants, pct: (totals.wants / base) * 100, target: 30 },
    savings: { amount: totals.savings, pct: (totals.savings / base) * 100, target: 20 },
  };
}

export function computePaycheckPlan(state = currentState) {
  const p1Income = state.incomes.filter((i) => i.day <= 14).reduce((s, i) => s + i.amount, 0);
  const p2Income = state.incomes.filter((i) => i.day > 14).reduce((s, i) => s + i.amount, 0);
  const p1Items = state.envelopes.filter((e) => e.paycheck === 1);
  const p2Items = state.envelopes.filter((e) => e.paycheck !== 1);
  const p1Assigned = p1Items.reduce((s, e) => s + e.planned, 0);
  const p2Assigned = p2Items.reduce((s, e) => s + e.planned, 0);
  return {
    p1: { label: 'Paycheck 1 (Nov 1)', income: p1Income, assigned: p1Assigned, buffer: p1Income - p1Assigned, items: p1Items },
    p2: { label: 'Paycheck 2 (Nov 15)', income: p2Income, assigned: p2Assigned, buffer: p2Income - p2Assigned, items: p2Items },
  };
}

export function simulateDebtPayoff(debts, extraMonthly = 0, strategy = 'avalanche') {
  const runSim = (extra, strat) => {
    const items = debts.map((d) => ({ ...d, bal: Number(d.balance) }));
    const curve = [items.reduce((s, d) => s + d.bal, 0)];
    let totalInterest = 0;
    let months = 0;
    const order = [];

    while (months < 180) {
      const active = items.filter((d) => d.bal > 0.01);
      if (active.length === 0) break;
      months++;

      for (const d of active) {
        const interest = d.bal * (d.apr / 100 / 12);
        d.bal += interest;
        totalInterest += interest;
      }

      let pool = extra;
      for (const d of active) {
        const pay = Math.min(d.bal, d.minPay);
        d.bal -= pay;
        if (pay < d.minPay) pool += d.minPay - pay;
      }

      const targets = items
        .filter((d) => d.bal > 0.01)
        .sort((a, b) => (strat === 'snowball' ? a.bal - b.bal : b.apr - a.apr));

      for (const t of targets) {
        if (pool <= 0.01) break;
        const pay = Math.min(t.bal, pool);
        t.bal -= pay;
        pool -= pay;
        if (t.bal <= 0.01 && !order.includes(t.name)) order.push(t.name);
      }

      for (const d of items) {
        if (d.bal <= 0.01 && !order.includes(d.name)) order.push(d.name);
      }
      curve.push(Math.max(0, items.reduce((s, d) => s + d.bal, 0)));
    }
    return { months, totalInterest, curve, order };
  };

  const baseline = runSim(0, strategy);
  const accelerated = runSim(extraMonthly, strategy);
  const altStrat = strategy === 'avalanche' ? 'snowball' : 'avalanche';
  const alternate = runSim(extraMonthly, altStrat);

  return {
    strategy,
    extraMonthly,
    baseline,
    accelerated,
    alternate,
    interestSaved: Math.max(0, baseline.totalInterest - accelerated.totalInterest),
    monthsSaved: Math.max(0, baseline.months - accelerated.months),
    totalDebt: debts.reduce((s, d) => s + Number(d.balance), 0),
  };
}

export function addTransaction(tx) {
  const id = `t-${Date.now().toString(36)}`;
  currentState.transactions.unshift({
    id,
    date: tx.date || '2026-11-18',
    type: tx.type === 'income' ? 'income' : 'expense',
    merchant: String(tx.merchant || 'Household Entry').trim(),
    envelopeId: tx.envelopeId || currentState.envelopes[0].id,
    amount: Math.max(0.01, Number(tx.amount) || 0),
    note: String(tx.note || '').trim(),
  });
  persist();
}

export function deleteTransaction(id) {
  currentState.transactions = currentState.transactions.filter((t) => t.id !== id);
  persist();
}

export function updateEnvelopePlan(envelopeId, newPlanned) {
  const env = currentState.envelopes.find((e) => e.id === envelopeId);
  if (!env) return;
  env.planned = Math.max(0, Math.round(Number(newPlanned) || 0));
  persist();
}

export function autoBalanceEnvelopes() {
  const summary = computeBudgetSummary(currentState);
  if (summary.leftToAssign === 0) return;
  const target = currentState.envelopes.find((e) => e.id === 'savings') || currentState.envelopes[currentState.envelopes.length - 1];
  target.planned = Math.max(0, target.planned + summary.leftToAssign);
  persist();
}

export function coverOverspend(overEnvelopeId, donorEnvelopeId = 'family') {
  const summary = computeBudgetSummary(currentState);
  const over = summary.envelopes.find((e) => e.id === overEnvelopeId);
  if (!over || over.remaining >= 0) return;
  const deficit = Math.ceil(Math.abs(over.remaining));
  const overRef = currentState.envelopes.find((e) => e.id === overEnvelopeId);
  const donorRef = currentState.envelopes.find((e) => e.id === donorEnvelopeId && e.id !== overEnvelopeId)
    || currentState.envelopes.find((e) => e.id !== overEnvelopeId && e.planned >= deficit);
  if (!overRef || !donorRef || donorRef.planned < deficit) return;
  donorRef.planned -= deficit;
  overRef.planned += deficit;
  persist();
}

export function toggleBillPaid(billId) {
  const bill = currentState.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paid = !bill.paid;
  persist();
}

export function updateGoalContribution(goalId, monthly) {
  const goal = currentState.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.monthly = Math.max(25, Math.round(Number(monthly) || 0));
  persist();
}

export function setDebtSimulation(strategy, extraMonthly) {
  if (strategy === 'avalanche' || strategy === 'snowball') currentState.debtStrategy = strategy;
  if (Number.isFinite(Number(extraMonthly))) currentState.debtExtraMonthly = Math.max(0, Math.min(1500, Number(extraMonthly)));
  persist();
}

export function resetDemoData() {
  currentState = clone(INITIAL_STATE);
  persist();
}

export function exportTransactionsCsv(state = currentState) {
  const envMap = new Map(state.envelopes.map((e) => [e.id, e.name]));
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const rows = [['Date', 'Type', 'Merchant', 'Envelope', 'Amount', 'Note'].map(esc).join(',')];
  for (const tx of state.transactions) {
    rows.push([tx.date, tx.type, tx.merchant, envMap.get(tx.envelopeId) || tx.envelopeId, tx.amount.toFixed(2), tx.note].map(esc).join(','));
  }
  return rows.join('\n');
}

export function exportSnapshotJson(state = currentState) {
  return JSON.stringify(state, null, 2);
}

export function importSnapshotJson(text) {
  const parsed = JSON.parse(text);
  if (!parsed || !Array.isArray(parsed.envelopes) || !Array.isArray(parsed.transactions)) {
    throw new Error('Invalid Hearthledger backup file.');
  }
  currentState = parsed;
  persist();
}
