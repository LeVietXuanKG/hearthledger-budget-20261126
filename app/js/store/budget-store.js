import { INITIAL_WORKSPACE } from './seed-household.js';
import { computeBudgetSummary } from '../math/cashflow-math.js';

const STORAGE_KEY = 'tallymark_workspace_v4';
const listeners = new Set();

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadWorkspace() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return clone(INITIAL_WORKSPACE);
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.months || !parsed.months['2026-11'] || !parsed.history || parsed.history.length < 12) {
      return clone(INITIAL_WORKSPACE);
    }
    return parsed;
  } catch {
    return clone(INITIAL_WORKSPACE);
  }
}

let workspace = loadWorkspace();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  } catch {
    // Storage quota or private browsing mode
  }
  for (const fn of listeners) fn(workspace);
}

export function getWorkspace() {
  return workspace;
}

export function getActiveMonthState() {
  const month = workspace.months[workspace.activeMonth] || workspace.months['2026-11'];
  return {
    ...month,
    householdName: workspace.householdName,
    assets: workspace.assets,
    goals: workspace.goals,
    debts: workspace.debts,
    debtStrategy: workspace.debtStrategy,
    debtExtraMonthly: workspace.debtExtraMonthly,
    subscriptions: workspace.subscriptions,
    history: workspace.history,
  };
}

export function getActiveSummary() {
  return computeBudgetSummary(getActiveMonthState());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setActiveMonth(monthKey) {
  if (!workspace.months[monthKey]) return;
  workspace.activeMonth = monthKey;
  persist();
}

export function replaceWorkspace(next) {
  workspace = next;
  persist();
}

export function addTransaction(tx) {
  const m = workspace.months[workspace.activeMonth];
  if (!m) return;
  m.transactions.unshift({
    id: `t-${Date.now().toString(36)}`,
    date: tx.date || `${m.monthKey}-${String(m.todayDay).padStart(2, '0')}`,
    type: tx.type === 'income' ? 'income' : 'expense',
    merchant: String(tx.merchant || 'Household Entry').trim(),
    envelopeId: tx.envelopeId || m.envelopes[0].id,
    amount: Math.max(0.01, Number(tx.amount) || 0),
    note: String(tx.note || '').trim(),
  });
  persist();
}

export function deleteTransaction(id) {
  const m = workspace.months[workspace.activeMonth];
  if (!m) return;
  m.transactions = m.transactions.filter((t) => t.id !== id);
  persist();
}

export function updateEnvelopePlan(envelopeId, newPlanned) {
  const m = workspace.months[workspace.activeMonth];
  const env = m?.envelopes.find((e) => e.id === envelopeId);
  if (!env) return;
  env.planned = Math.max(0, Math.round(Number(newPlanned) || 0));
  persist();
}

export function autoBalanceEnvelopes() {
  const m = workspace.months[workspace.activeMonth];
  if (!m) return;
  const summary = computeBudgetSummary(m);
  if (summary.leftToAssign === 0) return;
  const target = m.envelopes.find((e) => e.id === 'savings') || m.envelopes[m.envelopes.length - 1];
  target.planned = Math.max(0, target.planned + summary.leftToAssign);
  persist();
}

export function coverOverspend(overEnvelopeId, donorEnvelopeId = 'family') {
  const m = workspace.months[workspace.activeMonth];
  if (!m) return;
  const summary = computeBudgetSummary(m);
  const over = summary.envelopes.find((e) => e.id === overEnvelopeId);
  if (!over || over.remaining >= 0) return;
  const deficit = Math.ceil(Math.abs(over.remaining));
  const overRef = m.envelopes.find((e) => e.id === overEnvelopeId);
  const donorRef = m.envelopes.find((e) => e.id === donorEnvelopeId && e.id !== overEnvelopeId)
    || m.envelopes.find((e) => e.id !== overEnvelopeId && e.planned >= deficit);
  if (!overRef || !donorRef || donorRef.planned < deficit) return;
  donorRef.planned -= deficit;
  overRef.planned += deficit;
  persist();
}

export function toggleBillPaid(billId) {
  const m = workspace.months[workspace.activeMonth];
  const bill = m?.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paid = !bill.paid;
  persist();
}

export function toggleSubscriptionTrim(subId) {
  const sub = workspace.subscriptions.find((s) => s.id === subId);
  if (!sub) return;
  sub.trimmed = !sub.trimmed;
  persist();
}

export function updateGoalContribution(goalId, monthly) {
  const goal = workspace.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.monthly = Math.max(25, Math.round(Number(monthly) || 0));
  persist();
}

export function setDebtSimulation(strategy, extraMonthly) {
  if (strategy === 'avalanche' || strategy === 'snowball') workspace.debtStrategy = strategy;
  if (Number.isFinite(Number(extraMonthly))) {
    workspace.debtExtraMonthly = Math.max(0, Math.min(1500, Number(extraMonthly)));
  }
  persist();
}

export function resetDemoWorkspace() {
  workspace = clone(INITIAL_WORKSPACE);
  persist();
}
