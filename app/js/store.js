const STORAGE_KEY = 'tallymark_state_v2';

export const HOUSEHOLD_MONTH = '2026-11';
export const TODAY_DAY = 18;
export const DAYS_IN_MONTH = 30;

export const INITIAL_STATE = {
  householdName: 'Nora & Sam Alvarez · Portland, OR',
  monthLabel: 'November 2026',
  incomes: [
    { id: 'inc-1', name: 'Nora Salary (Biweekly #1)', day: 1, amount: 2425, owner: 'Nora' },
    { id: 'inc-2', name: 'Sam Salary (Biweekly #1)', day: 1, amount: 1500, owner: 'Sam' },
    { id: 'inc-3', name: 'Nora Salary (Biweekly #2)', day: 15, amount: 2425, owner: 'Nora' },
    { id: 'inc-4', name: 'Sam Salary (Biweekly #2)', day: 15, amount: 1500, owner: 'Sam' },
  ],
  envelopes: [
    { id: 'housing', name: 'Mortgage & Property Tax', bucket: 'needs', planned: 2150, rollover: 0, color: '#0F2942', paycheck: 1 },
    { id: 'groceries', name: 'Groceries & Market', bucket: 'needs', planned: 760, rollover: 42, color: '#0B7A6F', paycheck: 1 },
    { id: 'utilities', name: 'Utilities, Fiber & Water', bucket: 'needs', planned: 395, rollover: 18, color: '#278792', paycheck: 1 },
    { id: 'childcare', name: 'Childcare & School', bucket: 'needs', planned: 620, rollover: 0, color: '#366291', paycheck: 1 },
    { id: 'transit', name: 'Fuel, Transit & Auto Ins.', bucket: 'needs', planned: 420, rollover: 35, color: '#4E7AA8', paycheck: 2 },
    { id: 'dining', name: 'Dining Out & Coffee', bucket: 'wants', planned: 340, rollover: 0, color: '#D6453A', paycheck: 2 },
    { id: 'family', name: 'Kids Activities & Home', bucket: 'wants', planned: 425, rollover: 50, color: '#D97B38', paycheck: 2 },
    { id: 'personal', name: 'Subscriptions & Personal', bucket: 'wants', planned: 280, rollover: 0, color: '#8A63B5', paycheck: 2 },
    { id: 'savings', name: 'Emergency & Sinking', bucket: 'savings', planned: 1460, rollover: 0, color: '#0B7A6F', paycheck: 2 },
    { id: 'debt', name: 'Debt Payoff & Roth Extra', bucket: 'savings', planned: 1000, rollover: 0, color: '#C47A16', paycheck: 2 },
  ],
  bills: [
    { id: 'b1', name: 'Pacific Crest Mortgage', envelopeId: 'housing', dueDay: 1, amount: 2150, autopay: true, paid: true },
    { id: 'b2', name: 'Willamette Afterschool', envelopeId: 'childcare', dueDay: 3, amount: 540, autopay: true, paid: true },
    { id: 'b3', name: 'Portland Water & Sewer', envelopeId: 'utilities', dueDay: 8, amount: 74, autopay: true, paid: true },
    { id: 'b4', name: 'Auto Loan Payment (Min)', envelopeId: 'debt', dueDay: 12, amount: 340, autopay: true, paid: true },
    { id: 'b5', name: 'Family Mobile Plan', envelopeId: 'utilities', dueDay: 14, amount: 88, autopay: true, paid: true },
    { id: 'b6', name: 'Student Loan Minimum', envelopeId: 'debt', dueDay: 16, amount: 185, autopay: true, paid: true },
    { id: 'b7', name: 'PGE Electric & Gas', envelopeId: 'utilities', dueDay: 21, amount: 138, autopay: false, paid: false },
    { id: 'b8', name: 'Fiber Home Internet', envelopeId: 'utilities', dueDay: 24, amount: 65, autopay: true, paid: false },
    { id: 'b9', name: 'Auto & Home Insurance', envelopeId: 'transit', dueDay: 26, amount: 152, autopay: true, paid: false },
    { id: 'b10', name: 'Store Card Payoff + Extra', envelopeId: 'debt', dueDay: 28, amount: 475, autopay: false, paid: false },
  ],
  transactions: [
    { id: 't1', date: '2026-11-01', type: 'income', merchant: 'Cascade Robotics Payroll (Nora)', envelopeId: 'housing', amount: 2425.00, note: 'Payday 1 net deposit' },
    { id: 't2', date: '2026-11-01', type: 'income', merchant: 'OHSU Clinical Payroll (Sam)', envelopeId: 'housing', amount: 1500.00, note: 'Payday 1 net deposit' },
    { id: 't3', date: '2026-11-01', type: 'expense', merchant: 'Pacific Crest Mortgage', envelopeId: 'housing', amount: 2150.00, note: 'Principal, interest & escrow' },
    { id: 't4', date: '2026-11-02', type: 'expense', merchant: 'New Seasons Market', envelopeId: 'groceries', amount: 168.40, note: 'Weekly produce, oats & dairy' },
    { id: 't5', date: '2026-11-03', type: 'expense', merchant: 'Willamette Afterschool', envelopeId: 'childcare', amount: 540.00, note: 'November tuition for Mateo' },
    { id: 't6', date: '2026-11-04', type: 'expense', merchant: 'Stumptown Bakery & Coffee', envelopeId: 'dining', amount: 24.80, note: 'Morning pastries & espresso' },
    { id: 't7', date: '2026-11-05', type: 'expense', merchant: 'Burnside Fuel Station', envelopeId: 'transit', amount: 54.20, note: 'Full tank unleaded' },
    { id: 't8', date: '2026-11-06', type: 'expense', merchant: 'High-Yield Emergency Transfer', envelopeId: 'savings', amount: 745.00, note: 'Payday 1 automatic savings' },
    { id: 't9', date: '2026-11-07', type: 'expense', merchant: 'PSU Saturday Farmers Market', envelopeId: 'groceries', amount: 89.15, note: 'Apples, squash, bread & eggs' },
    { id: 't10', date: '2026-11-08', type: 'expense', merchant: 'Portland Water & Sewer', envelopeId: 'utilities', amount: 74.00, note: 'Monthly municipal utility' },
    { id: 't11', date: '2026-11-09', type: 'expense', merchant: 'Division Hardware & Garden', envelopeId: 'family', amount: 64.50, note: 'Weatherstripping & filters' },
    { id: 't12', date: '2026-11-10', type: 'expense', merchant: 'Hawthorne Ramen House', envelopeId: 'dining', amount: 72.40, note: 'Family Friday dinner' },
    { id: 't13', date: '2026-11-11', type: 'expense', merchant: 'Eastside Youth Soccer League', envelopeId: 'family', amount: 115.00, note: 'Winter indoor registration' },
    { id: 't14', date: '2026-11-12', type: 'expense', merchant: 'OnPoint Credit Auto Loan', envelopeId: 'debt', amount: 340.00, note: 'Scheduled monthly payment' },
    { id: 't15', date: '2026-11-12', type: 'expense', merchant: 'New Seasons Market', envelopeId: 'groceries', amount: 154.90, note: 'Mid-month pantry & meats' },
    { id: 't16', date: '2026-11-13', type: 'expense', merchant: 'Cloud Storage & Music Bundle', envelopeId: 'personal', amount: 29.99, note: 'Shared family plan' },
    { id: 't17', date: '2026-11-14', type: 'expense', merchant: 'Family Mobile Plan', envelopeId: 'utilities', amount: 88.00, note: 'Two lines unlimited' },
    { id: 't18', date: '2026-11-14', type: 'expense', merchant: 'TriMet Hop Fastpass Reload', envelopeId: 'transit', amount: 68.00, note: 'Commuter card auto-topup' },
    { id: 't19', date: '2026-11-15', type: 'income', merchant: 'Cascade Robotics Payroll (Nora)', envelopeId: 'housing', amount: 2425.00, note: 'Payday 2 net deposit' },
    { id: 't20', date: '2026-11-15', type: 'income', merchant: 'OHSU Clinical Payroll (Sam)', envelopeId: 'housing', amount: 1500.00, note: 'Payday 2 net deposit' },
    { id: 't21', date: '2026-11-15', type: 'expense', merchant: 'High-Yield Sinking Funds', envelopeId: 'savings', amount: 520.00, note: 'Roof repair + summer coast' },
    { id: 't22', date: '2026-11-16', type: 'expense', merchant: 'Federal Student Loan Servicer', envelopeId: 'debt', amount: 185.00, note: 'Monthly loan autopay' },
    { id: 't23', date: '2026-11-16', type: 'expense', merchant: 'Laurelhurst Pizzeria', envelopeId: 'dining', amount: 58.60, note: 'Post-game dinner' },
    { id: 't24', date: '2026-11-17', type: 'expense', merchant: 'New Seasons Market', envelopeId: 'groceries', amount: 141.35, note: 'Thanksgiving prep ingredients' },
    { id: 't25', date: '2026-11-17', type: 'expense', merchant: "Powell's City of Books", envelopeId: 'personal', amount: 84.00, note: 'Holiday books for family' },
    { id: 't26', date: '2026-11-18', type: 'expense', merchant: 'Alberta Street Bistro', envelopeId: 'dining', amount: 212.20, note: 'Anniversary dinner & coffee' },
    { id: 't27', date: '2026-11-18', type: 'expense', merchant: 'OMSI Field Trip & Supplies', envelopeId: 'childcare', amount: 42.00, note: 'Science museum school pass' },
  ],
  goals: [
    { id: 'g1', name: '6-Month Emergency Runway', current: 21400, target: 26070, monthly: 650, due: 'Jul 2027', color: '#0F2942', note: 'Liquid high-yield cash reserve for core Needs' },
    { id: 'g2', name: 'Roof & HVAC Sinking Fund', current: 4650, target: 8500, monthly: 380, due: 'Oct 2027', color: '#0B7A6F', note: 'Preventive home maintenance reserve' },
    { id: 'g3', name: 'Oregon Coast Summer Trip', current: 2850, target: 4200, monthly: 280, due: 'Jun 2027', color: '#366291', note: 'Cabin rental & dining paid 100% in cash' },
    { id: 'g4', name: 'Holiday Gifts & Hosting', current: 740, target: 950, monthly: 150, due: 'Dec 2026', color: '#C47A16', note: 'Zero credit-card carryover in January' },
  ],
  debts: [
    { id: 'd1', name: 'Home Furnishings Card', balance: 1650, apr: 21.9, minPay: 75, color: '#D6453A' },
    { id: 'd2', name: '2023 Hybrid Auto Loan', balance: 11400, apr: 5.9, minPay: 340, color: '#C47A16' },
    { id: 'd3', name: 'Graduate Student Loan', balance: 8900, apr: 4.5, minPay: 185, color: '#366291' },
  ],
  debtStrategy: 'avalanche',
  debtExtraMonthly: 350,
  history: [
    { month: 'Jun', income: 7650, needs: 4180, wants: 1320, saved: 2150 },
    { month: 'Jul', income: 7650, needs: 4290, wants: 1410, saved: 1950 },
    { month: 'Aug', income: 7850, needs: 4240, wants: 1260, saved: 2350 },
    { month: 'Sep', income: 7850, needs: 4310, wants: 1190, saved: 2350 },
    { month: 'Oct', income: 7850, needs: 4265, wants: 1155, saved: 2430 },
    { month: 'Nov', income: 7850, needs: 4345, wants: 1045, saved: 2460 },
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
  const remainingCash = totalIncome + totalRollover - totalSpent;
  const safeToSpend = Math.max(0, remainingCash - upcomingBillsTotal);
  const daysRemaining = Math.max(1, DAYS_IN_MONTH - TODAY_DAY);
  const dailySafe = Math.round(safeToSpend / daysRemaining);
  const savingsRate = totalIncome > 0 ? (savingsPlanned / totalIncome) * 100 : 0;
  const pacePct = (TODAY_DAY / DAYS_IN_MONTH) * 100;

  return {
    totalIncome,
    actualIncome,
    totalPlanned,
    totalRollover,
    leftToAssign,
    totalSpent,
    remainingCash,
    safeToSpend,
    daysRemaining,
    dailySafe,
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
    p1: { label: 'Payday 1 (Nov 1)', income: p1Income, assigned: p1Assigned, buffer: p1Income - p1Assigned, items: p1Items },
    p2: { label: 'Payday 2 (Nov 15)', income: p2Income, assigned: p2Assigned, buffer: p2Income - p2Assigned, items: p2Items },
  };
}

export function replaceState(nextState) {
  currentState = nextState;
  persist();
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
