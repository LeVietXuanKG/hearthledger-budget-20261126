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
