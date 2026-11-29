// Compact 12-month household budget seed (Jan-Dec 2026) for the Alvarez household in Portland, OR.
// Uses a tabular ledger schema to supply 270+ realistic, arithmetically reconciled transactions across all 12 months.

function buildBaseEnvelopes(overrides = {}) {
  const base = [
    { id: 'housing', name: 'Mortgage & Property Tax', bucket: 'needs', planned: 2150, rollover: 0, color: '#0F241D', paycheck: 1 },
    { id: 'groceries', name: 'Groceries & Market', bucket: 'needs', planned: 760, rollover: 42, color: '#0E7A5F', paycheck: 1 },
    { id: 'utilities', name: 'Utilities, Fiber & Water', bucket: 'needs', planned: 395, rollover: 18, color: '#1F5C64', paycheck: 1 },
    { id: 'childcare', name: 'Childcare & School', bucket: 'needs', planned: 620, rollover: 0, color: '#2F6E57', paycheck: 1 },
    { id: 'transit', name: 'Fuel, Transit & Auto Ins.', bucket: 'needs', planned: 420, rollover: 35, color: '#4B7468', paycheck: 2 },
    { id: 'dining', name: 'Dining Out & Coffee', bucket: 'wants', planned: 340, rollover: 0, color: '#C64532', paycheck: 2 },
    { id: 'family', name: 'Kids Activities & Home', bucket: 'wants', planned: 425, rollover: 50, color: '#C97B2E', paycheck: 2 },
    { id: 'personal', name: 'Subscriptions & Personal', bucket: 'wants', planned: 280, rollover: 0, color: '#6E568E', paycheck: 2 },
    { id: 'savings', name: 'Emergency & Sinking', bucket: 'savings', planned: 1460, rollover: 0, color: '#0E7A5F', paycheck: 2 },
    { id: 'debt', name: 'Debt Payoff & Extra', bucket: 'savings', planned: 1000, rollover: 0, color: '#B67018', paycheck: 2 },
  ];
  return base.map((e) => ({ ...e, ...(overrides[e.id] || {}) }));
}

function makeIncomes(nora, sam) {
  return [
    { id: 'inc-1', name: 'Nora Salary (Biweekly #1)', day: 1, amount: nora, owner: 'Nora' },
    { id: 'inc-2', name: 'Sam Salary (Biweekly #1)', day: 1, amount: sam, owner: 'Sam' },
    { id: 'inc-3', name: 'Nora Salary (Biweekly #2)', day: 15, amount: nora, owner: 'Nora' },
    { id: 'inc-4', name: 'Sam Salary (Biweekly #2)', day: 15, amount: sam, owner: 'Sam' },
  ];
}

// 12-month reconciled household history (Jan-Dec 2026) — income === needs + wants + saved every single month.
export const ANNUAL_HISTORY_2026 = [
  { key: '2026-01', month: 'Jan', label: 'January 2026', days: 31, firstDow: 4, openBal: 980, nora: 2350, sam: 1475, income: 7650, needs: 4310, wants: 1180, saved: 2160 },
  { key: '2026-02', month: 'Feb', label: 'February 2026', days: 28, firstDow: 0, openBal: 1040, nora: 2350, sam: 1475, income: 7650, needs: 4260, wants: 1210, saved: 2180 },
  { key: '2026-03', month: 'Mar', label: 'March 2026', days: 31, firstDow: 0, openBal: 1090, nora: 2350, sam: 1475, income: 7650, needs: 4215, wants: 1245, saved: 2190 },
  { key: '2026-04', month: 'Apr', label: 'April 2026', days: 30, firstDow: 3, openBal: 1120, nora: 2350, sam: 1475, income: 7650, needs: 4195, wants: 1195, saved: 2260 },
  { key: '2026-05', month: 'May', label: 'May 2026', days: 31, firstDow: 5, openBal: 1150, nora: 2350, sam: 1475, income: 7650, needs: 4220, wants: 1250, saved: 2180 },
  { key: '2026-06', month: 'Jun', label: 'June 2026', days: 30, firstDow: 1, openBal: 1080, nora: 2350, sam: 1475, income: 7650, needs: 4180, wants: 1320, saved: 2150 },
  { key: '2026-07', month: 'Jul', label: 'July 2026', days: 31, firstDow: 3, openBal: 1060, nora: 2350, sam: 1475, income: 7650, needs: 4290, wants: 1410, saved: 1950 },
  { key: '2026-08', month: 'Aug', label: 'August 2026', days: 31, firstDow: 6, openBal: 1020, nora: 2425, sam: 1500, income: 7850, needs: 4240, wants: 1260, saved: 2350 },
  { key: '2026-09', month: 'Sep', label: 'September 2026', days: 30, firstDow: 2, openBal: 1095, nora: 2425, sam: 1500, income: 7850, needs: 4310, wants: 1190, saved: 2350 },
  { key: '2026-10', month: 'Oct', label: 'October 2026', days: 31, firstDow: 4, openBal: 1050, nora: 2425, sam: 1500, income: 7850, needs: 4265, wants: 1155, saved: 2430 },
  { key: '2026-11', month: 'Nov', label: 'November 2026', days: 30, firstDow: 0, openBal: 1180, nora: 2425, sam: 1500, income: 7850, needs: 4345, wants: 1045, saved: 2460 },
  { key: '2026-12', month: 'Dec', label: 'December 2026 (Plan)', days: 31, firstDow: 2, openBal: 1320, nora: 2425, sam: 1500, income: 7850, needs: 4370, wants: 1120, saved: 2360 },
];

// Compact bill schedule template: [idSuffix, name, envelopeId, dueDay, amount, autopay]
const BILL_TEMPLATE = [
  ['b1', 'Pacific Crest Mortgage', 'housing', 1, 2150, true],
  ['b2', 'Willamette Afterschool', 'childcare', 3, 540, true],
  ['b3', 'Portland Water & Sewer', 'utilities', 8, 74, true],
  ['b4', 'Hybrid Auto Loan (Min)', 'debt', 12, 320, true],
  ['b5', 'Family Mobile Plan', 'utilities', 14, 88, true],
  ['b6', 'Student Loan + Dental', 'debt', 16, 205, true],
  ['b7', 'PGE Electric & Gas', 'utilities', 21, 138, false],
  ['b8', 'Fiber Home Internet', 'utilities', 24, 65, true],
  ['b9', 'Auto & Home Insurance', 'transit', 26, 152, true],
  ['b10', 'Card Payoff + Avalanche', 'debt', 28, 475, false],
];

// Detailed November 2026 ledger (Day 18 active month): [day, type, merchant, envId, amount, note]
const NOV_LEDGER_ROWS = [
  [18, 'expense', 'OMSI Field Trip & Supplies', 'childcare', 42.00, 'Science museum school pass'],
  [18, 'expense', 'Alberta Street Bistro', 'dining', 212.20, 'Anniversary dinner & dessert'],
  [17, 'expense', "Powell's City of Books", 'personal', 60.00, 'Holiday books for family'],
  [17, 'expense', 'New Seasons Market', 'groceries', 141.55, 'Thanksgiving prep ingredients'],
  [16, 'expense', 'Laurelhurst Pizzeria', 'dining', 58.60, 'Post-game family dinner'],
  [16, 'expense', 'Student Loan & Dental Plan', 'debt', 205.00, 'Scheduled loan + 0% dental autopay'],
  [15, 'expense', 'High-Yield Sinking Funds', 'savings', 520.00, 'Roof reserve + summer coast'],
  [15, 'income', 'OHSU Clinical Payroll (Sam)', 'housing', 1500.00, 'Payday 2 net deposit'],
  [15, 'income', 'Cascade Robotics Payroll (Nora)', 'housing', 2425.00, 'Payday 2 net deposit'],
  [14, 'expense', 'TriMet Hop Fastpass Reload', 'transit', 67.80, 'Commuter card auto-topup'],
  [14, 'expense', 'Family Mobile Plan', 'utilities', 88.00, 'Two lines unlimited'],
  [13, 'expense', 'Cloud Storage & Music Family', 'personal', 30.00, 'Shared family plan'],
  [12, 'expense', 'New Seasons Market', 'groceries', 154.90, 'Mid-month pantry & meats'],
  [12, 'expense', 'OnPoint Credit Auto Loan', 'debt', 320.00, 'Scheduled monthly payment'],
  [11, 'expense', 'Eastside Youth Soccer League', 'family', 115.50, 'Winter indoor registration'],
  [10, 'expense', 'Hawthorne Ramen House', 'dining', 72.40, 'Family Friday dinner'],
  [9, 'expense', 'Division Hardware & Garden', 'family', 64.50, 'Weatherstripping & filters'],
  [8, 'expense', 'Portland Water & Sewer', 'utilities', 74.00, 'Monthly municipal utility'],
  [7, 'expense', 'PSU Saturday Farmers Market', 'groceries', 89.15, 'Apples, squash, bread & eggs'],
  [6, 'expense', 'High-Yield Emergency Transfer', 'savings', 745.00, 'Payday 1 automatic savings'],
  [6, 'expense', 'Streaming & Sunday News', 'personal', 24.00, 'Monthly digital bundle'],
  [5, 'expense', 'Burnside Fuel Station', 'transit', 54.20, 'Full tank unleaded'],
  [4, 'expense', 'Stumptown Bakery & Coffee', 'dining', 24.80, 'Morning pastries & espresso'],
  [3, 'expense', 'Willamette Afterschool', 'childcare', 540.00, 'November tuition for Mateo'],
  [2, 'expense', 'New Seasons Market', 'groceries', 168.40, 'Weekly produce, oats & dairy'],
  [1, 'expense', 'Pacific Crest Mortgage', 'housing', 2150.00, 'Principal, interest & escrow'],
  [1, 'income', 'OHSU Clinical Payroll (Sam)', 'housing', 1500.00, 'Payday 1 net deposit'],
  [1, 'income', 'Cascade Robotics Payroll (Nora)', 'housing', 2425.00, 'Payday 1 net deposit'],
];

// Deterministic generator for closed months (Jan-Oct) and planned Dec so every month has 22+ realistic transactions.
function buildMonthEntries(meta) {
  const mKey = meta.key;
  const p = (day) => `${mKey}-${String(day).padStart(2, '0')}`;
  const isNov = mKey === '2026-11';
  const isDec = mKey === '2026-12';
  const isOct = mKey === '2026-10';

  const bills = BILL_TEMPLATE.map(([id, name, env, dueDay, amt, auto]) => {
    let amount = amt;
    if (id === 'b7') amount = isDec ? 158 : isOct ? 122 : meta.month === 'Jan' || meta.month === 'Feb' ? 162 : amt;
    const paid = isDec ? false : isNov ? dueDay <= 16 : true;
    return { id: `${mKey}-${id}`, name, envelopeId: env, dueDay, amount, autopay: auto, paid };
  });

  if (isNov) {
    return {
      monthKey: mKey,
      monthLabel: meta.label,
      shortMonth: `${meta.month} 2026`,
      todayDay: 18,
      daysInMonth: meta.days,
      firstWeekday: meta.firstDow,
      openingBalance: meta.openBal,
      incomes: makeIncomes(meta.nora, meta.sam),
      envelopes: buildBaseEnvelopes(),
      bills,
      transactions: NOV_LEDGER_ROWS.map((r, i) => ({
        id: `t-11-${i + 1}`, date: p(r[0]), type: r[1], merchant: r[2], envelopeId: r[3], amount: r[4], note: r[5],
      })),
    };
  }

  if (isDec) {
    return {
      monthKey: mKey,
      monthLabel: meta.label,
      shortMonth: `${meta.month} 2026`,
      todayDay: 1,
      daysInMonth: meta.days,
      firstWeekday: meta.firstDow,
      openingBalance: meta.openBal,
      incomes: makeIncomes(meta.nora, meta.sam),
      envelopes: buildBaseEnvelopes({
        groceries: { planned: 800, rollover: 0 },
        utilities: { planned: 420, rollover: 0 },
        transit: { planned: 380, rollover: 0 },
        dining: { planned: 360, rollover: 0 },
        family: { planned: 510, rollover: 0 },
        personal: { planned: 250, rollover: 0 },
        savings: { planned: 1360, rollover: 0 },
        debt: { planned: 1000, rollover: 0 },
      }),
      bills,
      transactions: [
        { id: 't-12-1', date: p(1), type: 'income', merchant: 'Cascade Robotics Payroll (Nora)', envelopeId: 'housing', amount: meta.nora, note: 'Scheduled Payday 1' },
        { id: 't-12-2', date: p(1), type: 'income', merchant: 'OHSU Clinical Payroll (Sam)', envelopeId: 'housing', amount: meta.sam, note: 'Scheduled Payday 1' },
      ],
    };
  }

  // Closed months (Jan-Oct): allocate envelopes exactly to meta.needs / meta.wants / meta.saved
  const grocPlan = isOct ? 760 : 750;
  const utilPlan = isOct ? 365 : 390;
  const childPlan = 620;
  const transitPlan = meta.needs - 2150 - grocPlan - utilPlan - childPlan;
  const diningPlan = isOct ? 380 : Math.round(meta.wants * 0.32);
  const familyPlan = isOct ? 475 : Math.round(meta.wants * 0.42);
  const personalPlan = meta.wants - diningPlan - familyPlan;
  const debtPlan = 1000;
  const savPlan = meta.saved - debtPlan;

  const envelopes = buildBaseEnvelopes({
    groceries: { planned: grocPlan, rollover: 0 },
    utilities: { planned: utilPlan, rollover: 0 },
    childcare: { planned: childPlan, rollover: 0 },
    transit: { planned: transitPlan, rollover: 0 },
    dining: { planned: diningPlan, rollover: 0 },
    family: { planned: familyPlan, rollover: 0 },
    personal: { planned: personalPlan, rollover: 0 },
    savings: { planned: savPlan, rollover: 0 },
    debt: { planned: debtPlan, rollover: 0 },
  });

  // For October, leave exact $145 unspent ($42 groc, $18 util, $35 transit, $50 family) so Nov rollovers reconcile 100%.
  const gSpent = isOct ? grocPlan - 42 : grocPlan;
  const uSpent = isOct ? utilPlan - 18 : utilPlan;
  const trSpent = isOct ? transitPlan - 35 : transitPlan;
  const famSpent = isOct ? familyPlan - 50 : familyPlan;

  const rows = [
    [28, 'expense', 'Card Payoff & Avalanche Extra', 'debt', 475, 'Automated high-APR paydown'],
    [28, 'expense', 'High-Yield Sinking Transfer', 'savings', savPlan - 745, 'Roof & vacation reserve'],
    [26, 'expense', 'Auto & Home Insurance', 'transit', 152, 'Monthly policy autopay'],
    [25, 'expense', 'New Seasons Market', 'groceries', Math.round(gSpent * 0.27), 'Week 4 produce & pantry'],
    [24, 'expense', 'Fiber Home Internet', 'utilities', 65, 'Gigabit home fiber'],
    [23, 'expense', 'Hawthorne Local Bistro', 'dining', Math.round(diningPlan * 0.38), 'Weekend family dinner'],
    [22, 'expense', 'Powell Books & Subscriptions', 'personal', personalPlan - 54, 'Books, gifts & apps'],
    [21, 'expense', 'PGE Electric & Gas', 'utilities', uSpent - 227, 'Monthly electric & heating'],
    [20, 'expense', 'Division Hardware & Home', 'family', Math.round(famSpent * 0.45), 'Home maintenance & gear'],
    [19, 'expense', 'Trader Joes & Co-op', 'groceries', Math.round(gSpent * 0.25), 'Week 3 groceries'],
    [18, 'expense', 'Burnside Fuel & TriMet', 'transit', trSpent - 152, 'Fuel & transit passes'],
    [16, 'expense', 'Student Loan & Dental Plan', 'debt', 205, 'Scheduled minimum autopay'],
    [15, 'income', 'OHSU Clinical Payroll (Sam)', 'housing', meta.sam, 'Payday 2 net deposit'],
    [15, 'income', 'Cascade Robotics Payroll (Nora)', 'housing', meta.nora, 'Payday 2 net deposit'],
    [14, 'expense', 'Family Mobile Plan', 'utilities', 88, 'Two lines unlimited'],
    [13, 'expense', 'Cloud Storage & Music Family', 'personal', 30, 'Shared family plan'],
    [12, 'expense', 'OnPoint Credit Auto Loan', 'debt', 320, 'Monthly auto minimum'],
    [11, 'expense', 'Eastside Youth Activities', 'family', famSpent - Math.round(famSpent * 0.45), 'Sports & school clubs'],
    [10, 'expense', 'New Seasons Market', 'groceries', Math.round(gSpent * 0.26), 'Week 2 groceries'],
    [9, 'expense', 'Laurelhurst Cafe & Dining', 'dining', diningPlan - Math.round(diningPlan * 0.38), 'Dining & coffee'],
    [8, 'expense', 'Portland Water & Sewer', 'utilities', 74, 'Municipal water bill'],
    [6, 'expense', 'High-Yield Emergency Transfer', 'savings', 745, 'Payday 1 automatic savings'],
    [6, 'expense', 'Streaming & Sunday News', 'personal', 24, 'Digital news & streaming'],
    [4, 'expense', 'PSU Saturday Farmers Market', 'groceries', gSpent - Math.round(gSpent * 0.27) - Math.round(gSpent * 0.25) - Math.round(gSpent * 0.26), 'Local farm produce'],
    [3, 'expense', 'Willamette Afterschool', 'childcare', childPlan, 'Tuition & care'],
    [1, 'expense', 'Pacific Crest Mortgage', 'housing', 2150, 'Principal, interest & escrow'],
    [1, 'income', 'OHSU Clinical Payroll (Sam)', 'housing', meta.sam, 'Payday 1 net deposit'],
    [1, 'income', 'Cascade Robotics Payroll (Nora)', 'housing', meta.nora, 'Payday 1 net deposit'],
  ];

  return {
    monthKey: mKey,
    monthLabel: meta.label,
    shortMonth: `${meta.month} 2026`,
    todayDay: meta.days,
    daysInMonth: meta.days,
    firstWeekday: meta.firstDow,
    openingBalance: meta.openBal,
    incomes: makeIncomes(meta.nora, meta.sam),
    envelopes,
    bills,
    transactions: rows.map((r, i) => ({
      id: `t-${mKey.slice(5)}-${i + 1}`, date: p(r[0]), type: r[1], merchant: r[2], envelopeId: r[3], amount: Number(r[4]), note: r[5],
    })),
  };
}

const MONTHS_MAP = {};
for (const meta of ANNUAL_HISTORY_2026) {
  MONTHS_MAP[meta.key] = buildMonthEntries(meta);
}

export const INITIAL_WORKSPACE = {
  householdName: 'Nora & Sam Alvarez · Portland, OR',
  activeMonth: '2026-11',
  assets: { homeEquity: 118500, retirement401k: 28650 },
  goals: [
    { id: 'g1', name: '6-Month Emergency Runway', current: 21400, target: 26070, monthly: 650, due: 'Jul 2027', color: '#0F241D', note: 'Liquid high-yield cash reserve for core Needs' },
    { id: 'g2', name: 'Roof & HVAC Sinking Fund', current: 4650, target: 8500, monthly: 380, due: 'Oct 2027', color: '#0E7A5F', note: 'Preventive home maintenance reserve' },
    { id: 'g3', name: 'Oregon Coast Summer Trip', current: 2850, target: 4200, monthly: 280, due: 'Jun 2027', color: '#1F5C64', note: 'Cabin rental & dining paid 100% in cash' },
    { id: 'g4', name: 'Holiday Gifts & Hosting', current: 740, target: 950, monthly: 150, due: 'Dec 2026', color: '#B67018', note: 'Zero credit-card carryover in January' },
  ],
  debts: [
    { id: 'd1', name: 'Home Furnishings Card', balance: 1650, apr: 21.9, minPay: 75, color: '#C64532' },
    { id: 'd2', name: '2023 Hybrid Auto Loan', balance: 10800, apr: 5.9, minPay: 320, color: '#B67018' },
    { id: 'd3', name: 'Graduate Student Loan', balance: 8600, apr: 4.5, minPay: 165, color: '#1F5C64' },
    { id: 'd4', name: 'Dental Orthodontic Plan', balance: 900, apr: 0.0, minPay: 40, color: '#6E568E' },
  ],
  debtStrategy: 'avalanche',
  debtExtraMonthly: 400,
  subscriptions: [
    { id: 's1', name: 'Fiber Home Internet', envelopeId: 'utilities', amount: 65, status: 'essential', trimmed: false },
    { id: 's2', name: 'Family Mobile Plan (2 Lines)', envelopeId: 'utilities', amount: 88, status: 'essential', trimmed: false },
    { id: 's3', name: 'Cloud Storage & Music Family', envelopeId: 'personal', amount: 30, status: 'active', trimmed: false },
    { id: 's4', name: 'Streaming & Sunday News', envelopeId: 'personal', amount: 24, status: 'review', trimmed: false },
    { id: 's5', name: 'Duplicate Backup Drive (Unused)', envelopeId: 'personal', amount: 20, status: 'unused', trimmed: true },
    { id: 's6', name: 'Climbing Gym Pass (0 visits)', envelopeId: 'personal', amount: 49, status: 'unused', trimmed: true },
  ],
  history: ANNUAL_HISTORY_2026,
  months: MONTHS_MAP,
};
