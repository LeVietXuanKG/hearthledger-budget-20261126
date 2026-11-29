import { computeRule503020, formatMoney } from '../math/cashflow-math.js';
import { simulateDebtPayoff } from '../math/debt-payoff.js';
import { escapeHtml, renderDebtPayoffSvg } from '../charts/ledger-charts.js';

export function renderGoalsAndDebt(root, state, { store }) {
  const rule = computeRule503020(state);
  const sim = simulateDebtPayoff(state.debts, state.debtExtraMonthly, state.debtStrategy);
  const emergencyGoal = state.goals[0];
  const monthlyNeeds = Math.max(1, rule.needs.amount);
  const runwayMonths = emergencyGoal ? emergencyGoal.current / monthlyNeeds : 0;

  const totalSavedCash = state.goals.reduce((s, g) => s + Number(g.current || 0), 0);
  const totalGoalMonthly = state.goals.reduce((s, g) => s + Number(g.monthly || 0), 0);
  const totalMinPay = state.debts.reduce((s, d) => s + Number(d.minPay || 0), 0);
  const netCashVsDebt = totalSavedCash - sim.totalDebt;
  const totalAssets = totalSavedCash + Number(state.assets?.homeEquity || 0) + Number(state.assets?.retirement401k || 0);
  const netWorth = totalAssets - sim.totalDebt;

  const goalsHtml = state.goals.map((g, idx) => {
    const pct = Math.min(100, Math.round((g.current / Math.max(1, g.target)) * 100));
    const rem = Math.max(0, g.target - g.current);
    const monthsLeft = rem === 0 ? 0 : Math.ceil(rem / Math.max(1, g.monthly));
    const dynNote = idx === 0
      ? `Covers ${runwayMonths.toFixed(1)} of 6.0 mo core Needs (${formatMoney(monthlyNeeds)}/mo)`
      : g.note;
    return `
      <div class="goal-card">
        <div class="goal-top">
          <strong>${escapeHtml(g.name)}</strong>
          <span class="num"><strong>${formatMoney(g.current)}</strong> / ${formatMoney(g.target)} (${pct}%)</span>
        </div>
        <div class="bar-track">
          <div class="bar-fill" style="width:${pct}%;background:${g.color}"></div>
        </div>
        <div class="goal-meta">
          <span>${escapeHtml(dynNote)}</span>
          <span class="num">${monthsLeft === 0 ? 'Funded ✓' : `${monthsLeft} mo @ `}<input class="budget-input" style="width:58px;padding:1.5px 4px;font-size:0.73rem" type="number" min="25" step="25" value="${g.monthly}" data-goal-mo="${g.id}" aria-label="Monthly funding for ${escapeHtml(g.name)}">/mo</span>
        </div>
      </div>
    `;
  }).join('');

  const debtRows = state.debts.map((d) => `
    <tr>
      <td><span class="env-dot" style="display:inline-block;margin-right:7px;background:${d.color}"></span><strong>${escapeHtml(d.name)}</strong></td>
      <td class="r">${formatMoney(d.balance)}</td>
      <td class="r">${d.apr.toFixed(1)}%</td>
      <td class="r">${formatMoney(d.minPay)}/mo</td>
    </tr>
  `).join('');

  const stratDiff = sim.alternate.totalInterest - sim.accelerated.totalInterest;
  const stratNote = stratDiff > 1
    ? `${sim.strategy === 'avalanche' ? 'Avalanche' : 'Snowball'} saves ${formatMoney(stratDiff)} more interest than ${sim.strategy === 'avalanche' ? 'Snowball' : 'Avalanche'}.`
    : stratDiff < -1
      ? `Switching to ${sim.strategy === 'avalanche' ? 'Snowball' : 'Avalanche'} saves ${formatMoney(Math.abs(stratDiff))} more interest.`
      : 'Both strategies yield similar total interest on these balances.';

  root.innerHTML = `
    <section class="page-head">
      <div>
        <h1>Emergency Runway, Sinking Funds &amp; Debt Simulator</h1>
        <p>Emergency reserve covers <strong class="num">${runwayMonths.toFixed(1)} months</strong> of core Needs · Household Net Worth <strong class="num">${formatMoney(netWorth)}</strong></p>
      </div>
      <div class="head-tools">
        <span class="badge badge-ok">Runway: ${runwayMonths.toFixed(1)} / 6.0 mo</span>
        <span class="badge badge-info">Debt-Free in ${sim.accelerated.months} mo</span>
      </div>
    </section>

    <section class="grid-2">
      <div class="stack">
        <div class="card">
          <div class="card-head">
            <h2>Household Savings &amp; Sinking Funds</h2>
            <small>${formatMoney(totalGoalMonthly)}/mo funded · Edit to recalculate ETA</small>
          </div>
          <div class="goal-list">${goalsHtml}</div>
        </div>

        <div class="card">
          <div class="card-head">
            <h2>Household Balance Sheet &amp; Net Worth</h2>
            <span class="badge badge-ok">Net Worth ${formatMoney(netWorth)}</span>
          </div>
          <div class="sim-stats" style="margin-bottom:7px">
            <div class="sim-stat">
              <small>Cash &amp; Sinking</small>
              <strong>${formatMoney(totalSavedCash)}</strong>
              <div style="font-size:0.7rem;color:var(--ink-muted)">4 funded reserves</div>
            </div>
            <div class="sim-stat">
              <small>Total Debt</small>
              <strong style="color:var(--terra)">${formatMoney(sim.totalDebt)}</strong>
              <div style="font-size:0.7rem;color:var(--ink-muted)">${state.debts.length} active accounts</div>
            </div>
            <div class="sim-stat">
              <small>Net Liquid Cash</small>
              <strong>${netCashVsDebt >= 0 ? '+' : ''}${formatMoney(netCashVsDebt)}</strong>
              <div style="font-size:0.7rem;color:var(--emerald);font-weight:700">+${formatMoney(totalGoalMonthly)}/mo saved</div>
            </div>
          </div>
          <div class="rule-bar" style="height:7px;margin-bottom:6px" aria-hidden="true">
            <div style="width:${Math.round((Number(state.assets?.homeEquity || 0) / totalAssets) * 100)}%;background:#0F241D" title="Home Equity"></div>
            <div style="width:${Math.round((Number(state.assets?.retirement401k || 0) / totalAssets) * 100)}%;background:#1F5C64" title="Retirement 401(k)"></div>
            <div style="width:${Math.round((totalSavedCash / totalAssets) * 100)}%;background:#0E7A5F" title="Liquid Cash & Sinking"></div>
          </div>
          <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;font-size:0.72rem;color:var(--ink-muted)">
            <span>Home Equity <strong class="num" style="color:var(--ink)">${formatMoney(state.assets?.homeEquity || 0)}</strong></span>
            <span>401(k) <strong class="num" style="color:var(--ink)">${formatMoney(state.assets?.retirement401k || 0)}</strong></span>
            <span>Debt/Assets <strong class="num" style="color:var(--emerald)">${((sim.totalDebt / Math.max(1, totalAssets)) * 100).toFixed(1)}%</strong></span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h2>Debt Payoff Simulator (Avalanche vs. Snowball)</h2>
          <span class="badge badge-ok">Saves ${formatMoney(sim.interestSaved)}</span>
        </div>

        <div class="sim-controls">
          <div class="seg-toggle" role="group" aria-label="Payoff strategy">
            <button type="button" data-strat="avalanche" class="${sim.strategy === 'avalanche' ? 'active' : ''}">Avalanche (High APR)</button>
            <button type="button" data-strat="snowball" class="${sim.strategy === 'snowball' ? 'active' : ''}">Snowball (Low Bal)</button>
          </div>
          <label class="slider-wrap">
            <span>Extra/mo: <strong class="num" id="extra-val">${formatMoney(sim.extraMonthly)}</strong></span>
            <input type="range" id="debt-extra-slider" min="0" max="1000" step="25" value="${sim.extraMonthly}">
          </label>
        </div>

        <div class="sim-stats">
          <div class="sim-stat">
            <small>Debt-Free Timeline</small>
            <strong>${sim.accelerated.months} months</strong>
            <div style="font-size:0.7rem;color:var(--emerald);font-weight:700">${sim.monthsSaved} months faster</div>
          </div>
          <div class="sim-stat">
            <small>Interest Saved</small>
            <strong>${formatMoney(sim.interestSaved)}</strong>
            <div style="font-size:0.7rem;color:var(--ink-muted)">Total int: ${formatMoney(sim.accelerated.totalInterest)}</div>
          </div>
          <div class="sim-stat">
            <small>Total Monthly Pay</small>
            <strong>${formatMoney(totalMinPay + sim.extraMonthly)}</strong>
            <div style="font-size:0.7rem;color:var(--ink-muted)">${formatMoney(totalMinPay)} min + ${formatMoney(sim.extraMonthly)} extra</div>
          </div>
        </div>

        ${renderDebtPayoffSvg(sim)}
        <div class="chart-caption">
          <span>Order: ${escapeHtml(sim.accelerated.order.join(' → '))}</span>
          <span><strong>${escapeHtml(stratNote)}</strong></span>
        </div>

        <table class="data-table" style="margin-top:6px">
          <thead>
            <tr><th>Account</th><th class="r">Balance</th><th class="r">APR</th><th class="r">Minimum</th></tr>
          </thead>
          <tbody>${debtRows}</tbody>
        </table>
      </div>
    </section>
  `;

  root.querySelectorAll('[data-strat]').forEach((btn) => {
    btn.addEventListener('click', () => store.setDebtSimulation(btn.getAttribute('data-strat'), state.debtExtraMonthly));
  });
  const slider = root.querySelector('#debt-extra-slider');
  slider?.addEventListener('input', () => {
    const lbl = root.querySelector('#extra-val');
    if (lbl) lbl.textContent = formatMoney(slider.value);
  });
  slider?.addEventListener('change', () => store.setDebtSimulation(state.debtStrategy, Number(slider.value)));

  root.querySelectorAll('[data-goal-mo]').forEach((inp) => {
    inp.addEventListener('change', () => store.updateGoalContribution(inp.getAttribute('data-goal-mo'), inp.value));
  });
}
