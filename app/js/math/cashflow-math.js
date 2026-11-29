export function formatMoney(value, decimals = 0) {
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(Number(value) || 0);
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function computeBudgetSummary(monthState) {
  const totalIncome = monthState.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
  const spentByEnv = new Map();
  let actualIncome = 0;
  let totalSpent = 0;

  for (const tx of monthState.transactions) {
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

  const envelopes = monthState.envelopes.map((env) => {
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
  const upcomingBills = monthState.bills.filter((b) => !b.paid).sort((a, b) => a.dueDay - b.dueDay);
  const upcomingBillsTotal = upcomingBills.reduce((s, b) => s + Number(b.amount || 0), 0);
  const remainingCash = totalIncome + totalRollover - totalSpent;
  const safeToSpend = Math.max(0, remainingCash - upcomingBillsTotal);
  const daysRemaining = Math.max(1, monthState.daysInMonth - monthState.todayDay);
  const dailySafe = Math.round(safeToSpend / daysRemaining);
  const savingsRate = totalIncome > 0 ? (savingsPlanned / totalIncome) * 100 : 0;
  const pacePct = (monthState.todayDay / monthState.daysInMonth) * 100;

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
    fmt: formatMoney,
  };
}

export function computeRule503020(monthState) {
  const summary = computeBudgetSummary(monthState);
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

export function computePaycheckPlan(monthState) {
  const p1Income = monthState.incomes.filter((i) => i.day <= 14).reduce((s, i) => s + i.amount, 0);
  const p2Income = monthState.incomes.filter((i) => i.day > 14).reduce((s, i) => s + i.amount, 0);
  const p1Items = monthState.envelopes.filter((e) => e.paycheck === 1);
  const p2Items = monthState.envelopes.filter((e) => e.paycheck !== 1);
  const p1Assigned = p1Items.reduce((s, e) => s + e.planned, 0);
  const p2Assigned = p2Items.reduce((s, e) => s + e.planned, 0);
  const m = monthState.shortMonth.split(' ')[0];
  return {
    p1: { label: `Payday 1 (${m} 1)`, income: p1Income, assigned: p1Assigned, buffer: p1Income - p1Assigned, items: p1Items },
    p2: { label: `Payday 2 (${m} 15)`, income: p2Income, assigned: p2Assigned, buffer: p2Income - p2Assigned, items: p2Items },
  };
}

export function computeDailyCashflowCurve(monthState) {
  const days = monthState.daysInMonth;
  const today = monthState.todayDay;
  const dailyDelta = new Array(days + 1).fill(0);

  for (const tx of monthState.transactions) {
    const day = Number(tx.date.slice(8, 10));
    if (day >= 1 && day <= days) {
      dailyDelta[day] += tx.type === 'income' ? Number(tx.amount) : -Number(tx.amount);
    }
  }

  for (const inc of monthState.incomes) {
    if (inc.day > today && inc.day <= days) {
      dailyDelta[inc.day] += Number(inc.amount);
    }
  }

  for (const bill of monthState.bills) {
    if (!bill.paid && bill.dueDay >= today && bill.dueDay <= days) {
      dailyDelta[bill.dueDay] -= Number(bill.amount);
    }
  }

  let balance = Number(monthState.openingBalance || 1000);
  const points = [];
  let minPoint = { day: 1, balance: Infinity };
  let maxBalance = balance;

  for (let d = 1; d <= days; d++) {
    balance += dailyDelta[d];
    const projected = d > today;
    const pt = { day: d, balance: Math.round(balance), projected };
    points.push(pt);
    if (pt.balance < minPoint.balance) minPoint = pt;
    if (pt.balance > maxBalance) maxBalance = pt.balance;
  }

  const todayPoint = points[Math.min(today, days) - 1] || points[0];
  const endPoint = points[points.length - 1];
  return { points, todayDay: today, daysInMonth: days, minPoint, maxBalance, todayPoint, endPoint };
}

export function computeSubscriptionAudit(subscriptions = []) {
  let activeMonthly = 0;
  let trimmedMonthly = 0;
  let trimmedCount = 0;
  for (const sub of subscriptions) {
    if (sub.trimmed) {
      trimmedMonthly += Number(sub.amount || 0);
      trimmedCount++;
    } else {
      activeMonthly += Number(sub.amount || 0);
    }
  }
  return {
    activeMonthly,
    activeAnnual: activeMonthly * 12,
    trimmedMonthly,
    trimmedAnnual: trimmedMonthly * 12,
    trimmedCount,
    totalCount: subscriptions.length,
  };
}
