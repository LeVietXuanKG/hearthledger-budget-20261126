// Textbook Debt Payoff Simulator: compares Minimums-only vs constant-budget Avalanche (highest APR) and Snowball (lowest balance).
export function simulateDebtPayoff(debts, extraMonthly = 0, strategy = 'avalanche') {
  const totalMinimums = debts.reduce((s, d) => s + Number(d.minPay || 0), 0);

  const runSim = (extra, strat, rolloverMins) => {
    const items = debts.map((d) => ({ ...d, bal: Number(d.balance) }));
    const curve = [items.reduce((s, d) => s + d.bal, 0)];
    let totalInterest = 0;
    let months = 0;
    const order = [];
    const monthlyBudget = totalMinimums + extra;

    while (months < 180) {
      const active = items.filter((d) => d.bal > 0.01);
      if (active.length === 0) break;
      months++;

      for (const d of active) {
        const interest = d.bal * (d.apr / 100 / 12);
        d.bal += interest;
        totalInterest += interest;
      }

      let paidThisMonth = 0;
      for (const d of active) {
        const pay = Math.min(d.bal, d.minPay);
        d.bal -= pay;
        paidThisMonth += pay;
        if (d.bal <= 0.01 && !order.includes(d.name)) order.push(d.name);
      }

      // True Avalanche/Snowball rolls every paid-off debt's freed minimum + extra into the target account.
      let pool = rolloverMins ? Math.max(0, monthlyBudget - paidThisMonth) : extra;
      if (pool > 0.01) {
        const targets = items
          .filter((d) => d.bal > 0.01)
          .sort((a, b) => (strat === 'snowball' ? a.bal - b.bal : b.apr - a.apr || a.bal - b.bal));

        for (const t of targets) {
          if (pool <= 0.01) break;
          const pay = Math.min(t.bal, pool);
          t.bal -= pay;
          pool -= pay;
          if (t.bal <= 0.01 && !order.includes(t.name)) order.push(t.name);
        }
      }

      curve.push(Math.max(0, items.reduce((s, d) => s + d.bal, 0)));
    }
    return { months, totalInterest, curve, order };
  };

  const baseline = runSim(0, strategy, false);
  const accelerated = runSim(extraMonthly, strategy, true);
  const altStrat = strategy === 'avalanche' ? 'snowball' : 'avalanche';
  const alternate = runSim(extraMonthly, altStrat, true);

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
