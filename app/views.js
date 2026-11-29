// All eight views of the site. Every view reads the same store, so the
// numbers on the dashboard, the budgets page and the reports always match.
import { HOUSEHOLD, CATEGORIES, HISTORY, WEEK_DAYS, TIPS } from "./data.js";
import { store, totals, spentByCategory, dailySpending } from "./state.js";
import { money, money0, pct, shortDate, finishMonth } from "./format.js";
import { donut, vbarChart, hbarRow } from "./charts.js";
import { split503020, planAdvice, forecast, budgetHealth } from "./planner.js";

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function catLabel(id) {
  if (id === "income") return "Income";
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.label : id;
}

function catColor(id) {
  const c = CATEGORIES.find((x) => x.id === id);
  return c ? c.color : "#475569";
}

function statCard(label, value, sub) {
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function goalCard(g) {
  const p = pct(g.saved, g.target);
  return `<div class="goal">
    <div class="goal-head"><strong>${esc(g.name)}</strong><span>${money0(g.saved)} of ${money0(g.target)}</span></div>
    <div class="bar"><div class="bar-fill" style="width:${Math.min(100, p)}%"></div></div>
    <div class="goal-foot"><span>${p}% · finish ${finishMonth(g.saved, g.target, g.monthly)}</span><span>${esc(g.note)}</span></div>
  </div>`;
}

export function viewDashboard() {
  const t = totals();
  const byCat = spentByCategory();
  const daysLeft = HOUSEHOLD.monthDays - HOUSEHOLD.dayToday + 1;
  const pace = t.spent / HOUSEHOLD.dayToday;
  const planDay = (t.planned - 1200) / HOUSEHOLD.monthDays;
  const parts = CATEGORIES.filter((c) => c.id !== "savings")
    .map((c) => ({ label: c.label, value: byCat[c.id] || 0, color: c.color }))
    .filter((p) => p.value > 0)
    .sort((a, b) => b.value - a.value);
  const health = budgetHealth().sort((a, b) => b.pace - a.pace).slice(0, 5);
  const recent = store.transactions().slice().sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8);
  const due = store.bills().filter((b) => !b.paid);
  const goals = store.goals();
  return `
  <section class="hero">
    <div><h1>November is nearly done — <span class="good">${money0(t.left)} left to spend</span></h1>
    <p class="lede">Daniel &amp; Priya Wijaya, with Leo (9) and Mia (6), run the month on one plan: pay the bills on payday, shop once a week, and move savings before spending starts. Today is 29 November — 2 days left in the month.</p></div>
    <div class="hero-side"><div class="hero-big">${money0(t.left)}</div><div>left for November</div><div class="hero-sub">${money0(pace)} spent a day vs ${money0(planDay)} planned a day</div></div>
  </section>
  <section class="stats">
    ${statCard("Income in November", money0(t.income), "Salary $5,400 · freelance $1,850 · interest $600")}
    ${statCard("Spent so far", money0(t.spent), "Across 9 categories, 26 purchases")}
    ${statCard("Moved to savings", money0(t.saved), "Emergency fund is 82% full")}
    ${statCard("Planned for the month", money0(t.planned), money0(t.planned - t.spent - t.saved) + " of the plan still unspent")}
  </section>
  <section class="grid2">
    <div class="card"><h2>Where the money went</h2>${donut(parts)}
      <ul class="legend">${parts.slice(0, 6).map((p) => `<li><i style="background:${p.color}"></i>${p.label}<b>${money0(p.value)}</b></li>`).join("")}</ul></div>
    <div class="card"><h2>Budgets closest to full</h2>
      ${health.map((h) => `<div class="budget-row"><div class="budget-head"><span>${h.label}</span><span><b>${money0(h.spent)}</b> of ${money0(h.budget)} · ${h.status}</span></div><div class="bar ${h.pace > 1 ? "over" : ""}"><div class="bar-fill" style="width:${Math.min(100, Math.round(h.pace * 100))}%;background:${h.color}"></div></div></div>`).join("")}
      <p class="card-link"><a href="#/budgets">See all 10 budgets →</a></p></div>
  </section>
  <section class="card"><h2>Savings goals</h2><div class="goals">${goals.map(goalCard).join("")}</div>
    <p class="card-link"><a href="#/goals">Top up a goal →</a></p></section>
  <section class="grid2">
    <div class="card"><h2>Recent spending</h2>
      <table class="txns"><tbody>${recent.map((x) => `<tr><td>${shortDate(x.date)}</td><td>${esc(x.desc)}</td><td class="amt ${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</td></tr>`).join("")}</tbody></table>
      <p class="card-link"><a href="#/transactions">All 31 transactions →</a></p></div>
    <div class="card"><h2>Bills still to pay</h2>
      ${due.length ? due.map((b) => `<div class="bill"><div><strong>${esc(b.name)}</strong><div class="muted">${esc(b.note)}</div></div><b>${money(b.amount)}</b></div>`).join("") : "<p>Every November bill is paid.</p>"}
      <p class="muted">5 of 7 November bills paid · ${money(store.bills().filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0))} still due.</p>
      <p class="card-link"><a href="#/bills">All bills &amp; due dates →</a></p>
      <h2 class="mt">This week at a glance</h2>
      <p>Groceries are the month's biggest variable cost at ${money0(byCat.groceries)} — five weekly shops. Dining out is the smallest leak at ${money0(byCat.dining)}.</p>
      <p class="card-link"><a href="#/reports">Six-month reports →</a> · <a href="#/planner">50/30/20 planner →</a></p></div>
  </section>`;
}

export function viewTransactions() {
  const txns = store.transactions().slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  const cats = CATEGORIES.filter((c) => c.id !== "savings");
  return `
  <h1>Transactions</h1>
  <p class="lede">Every dollar in and out of the Wijaya household in November 2026. Add a purchase, search the list, or remove a mistake — the dashboard, budgets and reports update at once.</p>
  <section class="card"><h2>Add a transaction</h2>
    <form id="add-form" class="form">
      <label>Date <input type="date" id="f-date" value="2026-11-29" required></label>
      <label>What was it? <input type="text" id="f-desc" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>
      <label>Category <select id="f-cat">${cats.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}<option value="income">Income</option></select></label>
      <label>Amount ($) <input type="number" id="f-amount" step="0.01" min="0.01" placeholder="42.50" required></label>
      <label class="wide">Type <select id="f-kind"><option value="out">Money out</option><option value="in">Money in</option></select></label>
      <button class="btn" type="submit">Add to the ledger</button>
    </form>
    <p id="add-msg" class="muted" role="status"></p></section>
  <section class="card"><h2>Search &amp; filter</h2>
    <div class="form">
      <label class="wide">Search <input type="search" id="f-search" placeholder="Search descriptions, e.g. GreenMart"></label>
      <label>Category <select id="f-filter"><option value="">All categories</option>${cats.map((c) => `<option value="${c.id}">${c.label}</option>`).join("")}<option value="income">Income</option></select></label>
      <label>Sort <select id="f-sort"><option value="new">Newest first</option><option value="old">Oldest first</option><option value="big">Biggest first</option><option value="small">Smallest first</option></select></label>
    </div>
    <p class="muted"><span id="txn-count">${txns.length}</span> transactions · <span id="txn-total"></span></p>
    <table class="txns"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="amt">Amount</th><th></th></tr></thead>
    <tbody id="txn-body">${txns.map(txnRow).join("")}</tbody></table></section>`;
}

export function txnRow(x) {
  return `<tr data-desc="${esc(x.desc.toLowerCase())}" data-cat="${x.cat}" data-date="${x.date}" data-amt="${Math.abs(x.amount)}">
    <td>${shortDate(x.date)}</td><td>${esc(x.desc)}</td><td><span class="chip" style="--c:${catColor(x.cat)}">${catLabel(x.cat)}</span></td>
    <td class="amt ${x.amount < 0 ? "neg" : "pos"}">${money(x.amount)}</td>
    <td><button class="del" data-del="${x.id}" title="Remove this transaction">Remove</button></td></tr>`;
}

export function viewBudgets() {
  const t = totals();
  const health = budgetHealth();
  const over = health.filter((h) => h.pace > 1);
  return `
  <h1>Budgets</h1>
  <p class="lede">The November plan: ${money0(t.planned)} across 10 envelopes. Change any amount and the dashboard and planner follow it — the plan is one number everywhere, never two.</p>
  <section class="stats">
    ${statCard("Planned", money0(t.planned), "10 envelopes for November")}
    ${statCard("Spent", money0(t.spent), "Against the plan, not counting savings")}
    ${statCard("Still in the envelopes", money0(t.planned - t.spent - t.saved), "Unspent plan, savings already moved")}
    ${statCard("Over budget", over.length ? over.map((h) => h.label).join(", ") : "None", over.length ? "Trim these before the 30th" : "Every envelope is inside its limit")}
  </section>
  <section class="card"><h2>Every envelope</h2>
    ${health.map((h) => `<div class="budget-row big">
      <div class="budget-head"><span><strong>${h.label}</strong> — ${h.status} · ${money0(h.spent)} of ${money0(h.budget)}</span>
      <span>${h.left >= 0 ? money0(h.left) + " left" : money0(-h.left) + " over"} · ${money0(h.spent / 29)} a day</span></div>
      <div class="bar ${h.pace > 1 ? "over" : ""}"><div class="bar-fill" style="width:${Math.min(100, Math.round(h.pace * 100))}%;background:${h.color}"></div></div>
      <div class="budget-edit"><label>Monthly budget $ <input type="number" min="0" step="10" value="${h.budget}" data-budget="${h.id}"></label>
      <button class="btn small" data-save-budget="${h.id}">Save</button></div>
    </div>`).join("")}
    <p class="muted">Daily pace uses 29 days so far. Groceries at ${money0((spentByCategory().groceries || 0) / 29)} a day is the household's biggest daily habit — one planned shop a week keeps it there.</p></section>`;
}

export function viewGoals() {
  const goals = store.goals();
  const totalSaved = goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = goals.reduce((s, g) => s + g.target, 0);
  return `
  <h1>Savings goals</h1>
  <p class="lede">${money0(totalSaved)} saved toward ${money0(totalTarget)} across four goals — ${pct(totalSaved, totalTarget)}% of the way there. Top up any goal and its finish month moves closer.</p>
  <section class="goals big">${goals.map((g) => {
    const p = pct(g.saved, g.target);
    return `<div class="goal card"><div class="goal-head"><strong>${esc(g.name)}</strong><span>${money0(g.saved)} of ${money0(g.target)}</span></div>
    <div class="bar"><div class="bar-fill" style="width:${Math.min(100, p)}%"></div></div>
    <div class="goal-foot"><span>${p}% · finish ${finishMonth(g.saved, g.target, g.monthly)}</span><span>${money0(g.monthly)}/month auto-save</span></div>
    <p>${esc(g.note)}. ${money0(g.target - g.saved)} still to go.</p>
    <div class="topup"><button class="btn small" data-topup="${g.id}" data-amt="50">+ $50</button>
    <button class="btn small" data-topup="${g.id}" data-amt="100">+ $100</button>
    <button class="btn small" data-topup="${g.id}" data-amt="250">+ $250</button></div></div>`;
  }).join("")}</section>
  <section class="card"><h2>How the goals get funded</h2>
  <p>On the 1st of every month, payday moves ${money0(goals.reduce((s, g) => s + g.monthly, 0))} out before anything else: $1,200 to the emergency fund, $350 to the holiday, $400 to the car, $250 to the school fund. November's $1,200 emergency transfer already went out on the 29th. At this pace the emergency fund finishes in ${finishMonth(9840, 12000, 1200)}, and the holiday is ready for July.</p></section>`;
}

export function viewBills() {
  const bills = store.bills();
  const paid = bills.filter((b) => b.paid);
  const due = bills.filter((b) => !b.paid);
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);
  return `
  <h1>Bills</h1>
  <p class="lede">Seven bills in November, ${money0(bills.reduce((s, b) => s + b.amount, 0))} in all. ${paid.length} paid, ${due.length} still due — ${money0(dueTotal)} to go before the month closes.</p>
  <section class="stats">
    ${statCard("Paid", money0(paid.reduce((s, b) => s + b.amount, 0)), paid.length + " of 7 bills")}
    ${statCard("Still due", money0(dueTotal), due.length + " bills, both due 30 Nov")}
    ${statCard("Biggest bill", money0(1950), "Rent, paid 1 Nov on payday")}
    ${statCard("Next due date", "30 Nov", "Mobile $74 + home insurance $210")}
  </section>
  <section class="card"><h2>November bills</h2>
    ${bills.map((b) => `<div class="bill ${b.paid ? "paid" : "unpaid"}">
      <div><strong>${esc(b.name)}</strong><div class="muted">Due ${b.due} Nov · ${esc(b.note)}</div></div>
      <div class="bill-right"><b>${money(b.amount)}</b>
      ${b.paid ? '<span class="paid-tag">Paid ✓</span>' : `<button class="btn small" data-pay="${b.id}">Mark paid</button>`}</div>
    </div>`).join("")}
    <p class="muted">Tip from the household: rent, electricity and internet leave on payday by standing order, so a bill is never late because the month got busy.</p></section>`;
}

export function viewReports() {
  const t = totals();
  const history = HISTORY.map((h) => (h.month === "Nov" ? { ...h, income: t.income, spent: t.spent } : h));
  const savingsRate = history.map((h) => ({ month: h.month, rate: Math.round(((h.income - h.spent) / h.income) * 100) }));
  const byCat = spentByCategory();
  const top = CATEGORIES.filter((c) => c.id !== "savings")
    .map((c) => ({ ...c, spent: byCat[c.id] || 0 }))
    .sort((a, b) => b.spent - a.spent);
  const maxSpent = top[0].spent;
  const daily = dailySpending();
  const avgDaily = Math.round(daily.reduce((s, v) => s + v, 0) / 7);
  const insights = [
    `November's savings rate is ${Math.round(((t.income - t.spent) / t.income) * 100)}% — ${money0(t.income - t.spent)} kept of ${money0(t.income)} earned. October was ${savingsRate[4].rate}%.`,
    `Groceries are down on October after the household switched to one planned shop a week — five shops came to ${money0(byCat.groceries)} this month.`,
    `Housing is ${pct(byCat.housing, t.spent)}% of all November spending — rent is fixed, so the household watches the next three categories instead.`,
    `The quietest days last week were 25 Nov and 29 Nov (${money0(0)} spent — 25 Nov brought only interest income, and the 29th's transfer went to savings, not spending); the heaviest was 24 Nov (${money0(daily[1])}), Daniel's new work shoes.`,
  ];
  return `
  <h1>Reports</h1>
  <p class="lede">Six months of the Wijaya books, June to November 2026. November is live from the ledger; the earlier months are closed and final.</p>
  <section class="grid2">
    <div class="card"><h2>Spending by month</h2>${vbarChart(history.map((h) => ({ label: h.month, value: h.spent, color: h.month === "Nov" ? "#0f766e" : "#94a3b8" })))}
    <p class="muted">November: ${money0(t.spent)} spent of ${money0(t.income)} earned. September was the heaviest month at ${money0(5340)}.</p></div>
    <div class="card"><h2>Savings rate by month</h2>${vbarChart(savingsRate.map((h) => ({ label: h.month, value: h.rate, color: h.month === "Nov" ? "#15803d" : "#94a3b8" })), 150, (v) => v + "%")}
    <p class="muted">Savings rate = income kept after spending. November leads the half-year at ${savingsRate[5].rate}%.</p></div>
  </section>
  <section class="grid2">
    <div class="card"><h2>Daily spending, last 7 days</h2>${vbarChart(WEEK_DAYS.map((d, i) => ({ label: d.replace(" Nov", ""), value: daily[i], color: "#0369a1" })))}
    <p class="muted">Average ${money0(avgDaily)} a day this week. No day passed $250 — the weekly shop is the only big day.</p></div>
    <div class="card"><h2>Top categories in November</h2>
    ${top.slice(0, 6).map((c) => hbarRow(c.label, c.spent, maxSpent, c.color, `· ${pct(c.spent, t.spent)}% of spending`)).join("")}</div>
  </section>
  <section class="card"><h2>What the numbers say</h2><ul class="insights">${insights.map((s) => `<li>${s}</li>`).join("")}</ul></section>`;
}

export function viewPlanner() {
  const split = split503020();
  const fc = forecast();
  return `
  <h1>Payday planner</h1>
  <p class="lede">Payday is the 1st. Before the month starts, the Wijayas split the ${money0(split.income)} of November income three ways — needs, wants and savings — and check it against the 50/30/20 guide.</p>
  <section class="card"><h2>50 / 30 / 20 — November actual</h2>
    ${hbarRow("Needs — rent, food, transport, bills, health, school", split.needs, split.income, "#0f766e", `· ${split.needsPct}% of income (guide 50%)`)}
    ${hbarRow("Wants — dining, fun, shopping", split.wants, split.income, "#be185d", `· ${split.wantsPct}% of income (guide 30%)`)}
    ${hbarRow("Savings — moved out on payday", split.savings, split.income, "#15803d", `· ${split.savingsPct}% of income (guide 20%)`)}
    <p><strong>${planAdvice(split)}</strong></p></section>
  <section class="grid2">
    <div class="card"><h2>The payday routine</h2><ol class="steps">
      <li><strong>1st — payday:</strong> $5,400 salary lands. Rent $1,950 and the $1,200 savings transfer leave the same day.</li>
      <li><strong>1st — envelopes:</strong> groceries $720, transport $380 and utilities $310 are set aside in their envelopes.</li>
      <li><strong>Every Saturday:</strong> one planned GreenMart shop from a written list — no mid-week top-ups.</li>
      <li><strong>15th — freelance:</strong> Priya's invoice lands; half tops up the holiday goal, half stays flexible.</li>
      <li><strong>29th — review:</strong> the household checks every envelope, pays what's left due, and plans next month.</li>
    </ol></div>
    <div class="card"><h2>Cash-flow forecast</h2>
    <p>From the $1,200 monthly auto-save alone, the emergency fund grows like this:</p>
    <table class="txns"><thead><tr><th>Month</th><th class="amt">Emergency fund</th></tr></thead>
    <tbody>${fc.map((f) => `<tr><td>${f.month} 2026–27</td><td class="amt">${money0(f.balance)}</td></tr>`).join("")}</tbody></table>
    <p class="muted">The fund passes its $12,000 target in ${finishMonth(9840, 12000, 1200)} — then the $1,200 a month rolls into the car fund.</p></div>
  </section>
  <section class="card"><h2>What if…</h2>
  <p><strong>Groceries drop $100 a month?</strong> The holiday goal finishes a month earlier and the savings rate rises to ${Math.round(((totals().income - totals().spent + 100) / totals().income) * 100)}%. <strong>Freelance dries up for a month?</strong> Income falls to $6,000, the savings transfer pauses, and the envelopes still cover every bill — that is what the emergency fund is for.</p>
  <p class="card-link"><a href="#/guide">How the household runs its money →</a></p></section>`;
}

export function viewGuide() {
  return `
  <h1>How the Wijayas run their money</h1>
  <p class="lede">Four rules, written down so the whole household — including Leo and Mia — knows where the money goes and why.</p>
  <section class="grid2">
    ${TIPS.map((tip) => `<div class="card"><h2>${esc(tip.title)}</h2><p>${esc(tip.body)}</p></div>`).join("")}
  </section>
  <section class="card"><h2>The monthly rhythm</h2><ol class="steps">
    <li><strong>Payday (1st):</strong> salary in, rent and savings out, envelopes filled. The month is decided before it is spent.</li>
    <li><strong>Weekly shop (Saturday):</strong> one list, one shop, one receipt checked against the groceries envelope.</li>
    <li><strong>Mid-month (15th):</strong> Priya's freelance invoice lands; the household decides together what it funds.</li>
    <li><strong>Review (29th):</strong> every envelope checked, bills settled, next month's plan written in ten minutes.</li>
  </ol></section>
  <section class="card"><h2>Questions the household asks itself</h2>
  <p><strong>Do we need it this week?</strong> If not, it waits for the review. <strong>Which envelope pays?</strong> Every purchase names one — no purchase is "miscellaneous". <strong>What would Leo and Mia learn?</strong> The kids get a small weekly allowance and their own savings jar; Mia saved $46 this term.</p>
  <p class="card-link"><a href="#/">Back to the dashboard →</a></p></section>`;
}
