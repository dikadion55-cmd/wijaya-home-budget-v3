// Ledger data for the Wijaya household, November 2026.
// Every figure on the site is computed from these rows, so the dashboard,
// budgets, goals, bills and reports can never disagree with each other.
export const HOUSEHOLD = {
  name: "The Wijaya Household",
  members: ["Daniel", "Priya", "Leo (9)", "Mia (6)"],
  month: "November 2026",
  monthDays: 30,
  dayToday: 29,
  payday: 1,
  currency: "USD",
};

export const CATEGORIES = [
  { id: "housing", label: "Housing", color: "#0f766e", budget: 1950 },
  { id: "groceries", label: "Groceries", color: "#65a30d", budget: 720 },
  { id: "transport", label: "Transport", color: "#0369a1", budget: 380 },
  { id: "utilities", label: "Utilities", color: "#b45309", budget: 310 },
  { id: "dining", label: "Dining Out", color: "#be185d", budget: 260 },
  { id: "kids", label: "Kids & School", color: "#7c3aed", budget: 420 },
  { id: "health", label: "Health", color: "#dc2626", budget: 240 },
  { id: "entertainment", label: "Entertainment", color: "#0891b2", budget: 150 },
  { id: "shopping", label: "Shopping", color: "#4d7c0f", budget: 300 },
  { id: "savings", label: "Savings", color: "#15803d", budget: 1200 },
];

// Income rows are positive; every other row is spending out of the plan.
export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-01", desc: "Daniel — salary, Northwind Studio", cat: "income", amount: 5400 },
  { id: "t02", date: "2026-11-01", desc: "Rent — Maple Court apartment", cat: "housing", amount: -1950 },
  { id: "t03", date: "2026-11-02", desc: "GreenMart weekly shop", cat: "groceries", amount: -148.20 },
  { id: "t04", date: "2026-11-02", desc: "Bus passes — Daniel & Priya", cat: "transport", amount: -96 },
  { id: "t05", date: "2026-11-03", desc: "Electricity bill — City Power", cat: "utilities", amount: -132.40 },
  { id: "t06", date: "2026-11-04", desc: "Leo — football club term fee", cat: "kids", amount: -120 },
  { id: "t07", date: "2026-11-05", desc: "Priya — freelance invoice, Bloom Co", cat: "income", amount: 920 },
  { id: "t08", date: "2026-11-06", desc: "GreenMart weekly shop", cat: "groceries", amount: -162.55 },
  { id: "t09", date: "2026-11-07", desc: "Family dinner — Warung Sari", cat: "dining", amount: -58.40 },
  { id: "t10", date: "2026-11-08", desc: "Petrol — Shell Station", cat: "transport", amount: -52.10 },
  { id: "t11", date: "2026-11-09", desc: "Mia — school books & stationery", cat: "kids", amount: -64.80 },
  { id: "t12", date: "2026-11-10", desc: "Internet — FiberHome 100 Mbps", cat: "utilities", amount: -59 },
  { id: "t13", date: "2026-11-11", desc: "Pharmacy — flu medicine & vitamins", cat: "health", amount: -43.25 },
  { id: "t14", date: "2026-11-12", desc: "GreenMart weekly shop", cat: "groceries", amount: -141.90 },
  { id: "t15", date: "2026-11-13", desc: "Cinema — Leo & Mia, animated film", cat: "entertainment", amount: -38 },
  { id: "t16", date: "2026-11-14", desc: "Winter jackets — Leo & Mia", cat: "shopping", amount: -118.60 },
  { id: "t17", date: "2026-11-15", desc: "Priya — freelance invoice, Bloom Co", cat: "income", amount: 930 },
  { id: "t18", date: "2026-11-16", desc: "GreenMart weekly shop", cat: "groceries", amount: -155.30 },
  { id: "t19", date: "2026-11-17", desc: "Dentist check-up — Mia", cat: "health", amount: -85 },
  { id: "t20", date: "2026-11-18", desc: "Takeaway pizza night", cat: "dining", amount: -34.75 },
  { id: "t21", date: "2026-11-19", desc: "Water bill — City Water", cat: "utilities", amount: -48.60 },
  { id: "t22", date: "2026-11-20", desc: "Petrol — Shell Station", cat: "transport", amount: -47.85 },
  { id: "t23", date: "2026-11-21", desc: "GreenMart weekly shop + market", cat: "groceries", amount: -129.40 },
  { id: "t24", date: "2026-11-22", desc: "Leo — school trip deposit", cat: "kids", amount: -95 },
  { id: "t25", date: "2026-11-23", desc: "Streaming — family plan (monthly)", cat: "entertainment", amount: -15.99 },
  { id: "t26", date: "2026-11-24", desc: "Daniel — new work shoes", cat: "shopping", amount: -89.50 },
  { id: "t27", date: "2026-11-25", desc: "Interest — savings account", cat: "income", amount: 600 },
  { id: "t28", date: "2026-11-26", desc: "Thanksgiving groceries — GreenMart", cat: "groceries", amount: -86.20 },
  { id: "t29", date: "2026-11-27", desc: "Family lunch — Bistro Lima", cat: "dining", amount: -47.30 },
  { id: "t30", date: "2026-11-28", desc: "Gym — Priya, monthly", cat: "health", amount: -42 },
  { id: "t31", date: "2026-11-29", desc: "Transfer to emergency fund", cat: "savings", amount: -1200 },
];

export const BILLS = [
  { id: "b1", name: "Rent — Maple Court", amount: 1950, due: 1, paid: true, note: "Paid 1 Nov" },
  { id: "b2", name: "Electricity — City Power", amount: 132.40, due: 3, paid: true, note: "Paid 3 Nov" },
  { id: "b3", name: "Internet — FiberHome", amount: 59, due: 10, paid: true, note: "Paid 10 Nov" },
  { id: "b4", name: "Water — City Water", amount: 48.60, due: 19, paid: true, note: "Paid 19 Nov" },
  { id: "b5", name: "Streaming — family plan", amount: 15.99, due: 23, paid: true, note: "Paid 23 Nov" },
  { id: "b6", name: "Mobile — Daniel & Priya", amount: 74, due: 30, paid: false, note: "Due tomorrow" },
  { id: "b7", name: "Home insurance — quarterly", amount: 210, due: 30, paid: false, note: "Due tomorrow" },
];

export const GOALS = [
  { id: "g1", name: "Emergency fund", target: 12000, saved: 9840, monthly: 1200, note: "6 months of essentials" },
  { id: "g2", name: "Family holiday — Bali", target: 3200, saved: 2150, monthly: 350, note: "Flights + 5 nights, July" },
  { id: "g3", name: "New car down payment", target: 8000, saved: 3120, monthly: 400, note: "Trade in the old sedan" },
  { id: "g4", name: "Leo & Mia school fund", target: 5000, saved: 1780, monthly: 250, note: "Next school year fees" },
];

// Six months of totals, June–November 2026. November is computed live;
// the earlier months are the household's closed books.
export const HISTORY = [
  { month: "Jun", income: 7450, spent: 4980 },
  { month: "Jul", income: 7620, spent: 5210 },
  { month: "Aug", income: 7380, spent: 4890 },
  { month: "Sep", income: 7810, spent: 5340 },
  { month: "Oct", income: 7690, spent: 5120 },
  { month: "Nov", income: 0, spent: 0 }, // filled in live from TRANSACTIONS
];

// Daily spending for the last 7 days, Nov 23–29, from the ledger.
export const WEEK_DAYS = ["23 Nov", "24 Nov", "25 Nov", "26 Nov", "27 Nov", "28 Nov", "29 Nov"];

export const TIPS = [
  { title: "Pay yourself first", body: "Move the $1,200 savings transfer on payday, before any spending. November's transfer already went out on the 29th — the emergency fund is 82% full." },
  { title: "Groceries are the leak", body: "Five GreenMart shops came to $823.55 this month. A written list and one big shop a week beats five small ones — the household cut its grocery trips to one a week to keep it there." },
  { title: "The 50/30/20 check", body: "Needs are at 47% of income this month, wants at 5%, savings at 15%. Needs sit under the 50% guide, but savings are short of the 20% guide — the planner shows the trade-off." },
  { title: "Bills on autopilot", body: "Five of seven November bills are paid. Put the two due on the 30th — mobile $74 and home insurance $210 — on autopay so a late fee never eats a grocery run." },
];
