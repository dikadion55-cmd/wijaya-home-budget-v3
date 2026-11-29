// The household store: the ledger from data.js plus the family's own
// edits, kept on this device only. Nothing leaves the browser.
import { TRANSACTIONS, GOALS, BILLS, CATEGORIES } from "./data.js";

const KEY = "wijaya-budget-v3";

function loadEdits() {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}

function saveEdits(edits) {
  try {
    localStorage.setItem(KEY, JSON.stringify(edits));
  } catch {
    // Private mode or storage full: the site still works for this visit.
  }
}

export const store = {
  edits: loadEdits(),

  transactions() {
    const extra = this.edits.added || [];
    const removed = new Set(this.edits.removed || []);
    return [...TRANSACTIONS.filter((t) => !removed.has(t.id)), ...extra];
  },

  addTransaction(tx) {
    const edits = this.edits;
    edits.added = [...(edits.added || []), tx];
    this.edits = edits;
    saveEdits(edits);
  },

  removeTransaction(id) {
    const edits = this.edits;
    edits.added = (edits.added || []).filter((t) => t.id !== id);
    if (TRANSACTIONS.some((t) => t.id === id)) {
      edits.removed = [...(edits.removed || []), id];
    }
    this.edits = edits;
    saveEdits(edits);
  },

  budgets() {
    const over = this.edits.budgets || {};
    return CATEGORIES.map((c) => ({ ...c, budget: over[c.id] ?? c.budget }));
  },

  setBudget(id, amount) {
    const edits = this.edits;
    edits.budgets = { ...(edits.budgets || {}), [id]: amount };
    this.edits = edits;
    saveEdits(edits);
  },

  goals() {
    const over = this.edits.goals || {};
    return GOALS.map((g) => ({ ...g, saved: over[g.id] ?? g.saved }));
  },

  topUpGoal(id, amount) {
    const goals = this.goals();
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const edits = this.edits;
    edits.goals = { ...(edits.goals || {}), [id]: Math.min(goal.target, goal.saved + amount) };
    this.edits = edits;
    saveEdits(edits);
  },

  bills() {
    const paid = this.edits.billsPaid || {};
    return BILLS.map((b) => ({ ...b, paid: paid[b.id] ?? b.paid }));
  },

  payBill(id) {
    const edits = this.edits;
    edits.billsPaid = { ...(edits.billsPaid || {}), [id]: true };
    this.edits = edits;
    saveEdits(edits);
  },

  resetAll() {
    this.edits = {};
    saveEdits({});
  },
};

// --- Derived figures: every view reads these, so they always agree. ---
export function totals() {
  const txns = store.transactions();
  const income = txns.filter((t) => t.cat === "income").reduce((s, t) => s + t.amount, 0);
  const spent = txns
    .filter((t) => t.cat !== "income" && t.cat !== "savings")
    .reduce((s, t) => s + -t.amount, 0);
  const saved = txns.filter((t) => t.cat === "savings").reduce((s, t) => s + -t.amount, 0);
  const planned = store.budgets().reduce((s, c) => s + c.budget, 0);
  return { income, spent, saved, planned, left: income - spent - saved };
}

export function spentByCategory() {
  const txns = store.transactions();
  const map = {};
  for (const c of store.budgets()) map[c.id] = 0;
  for (const t of txns) {
    if (t.cat === "income" || t.cat === "savings") continue;
    if (map[t.cat] !== undefined) map[t.cat] += -t.amount;
  }
  return map;
}

export function dailySpending() {
  // Nov 23–29, from the ledger, in the order WEEK_DAYS lists them.
  const days = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-28", "2026-11-29"];
  return days.map((d) =>
    store.transactions().filter((t) => t.date === d && t.cat !== "income" && t.cat !== "savings").reduce((s, t) => s + -t.amount, 0),
  );
}
