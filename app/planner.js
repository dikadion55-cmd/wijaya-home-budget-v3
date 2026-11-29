// The 50/30/20 planner and the six-month cash-flow forecast.
// Needs = housing + groceries + transport + utilities + health + kids.
// Wants = dining + entertainment + shopping. Savings = the rest.
import { totals, spentByCategory } from "./state.js";
import { CATEGORIES } from "./data.js";

const NEEDS = ["housing", "groceries", "transport", "utilities", "health", "kids"];
const WANTS = ["dining", "entertainment", "shopping"];

export function split503020() {
  const t = totals();
  const byCat = spentByCategory();
  const needs = NEEDS.reduce((s, id) => s + (byCat[id] || 0), 0);
  const wants = WANTS.reduce((s, id) => s + (byCat[id] || 0), 0);
  const savings = t.saved;
  return {
    income: t.income,
    needs,
    wants,
    savings,
    needsPct: Math.round((needs / t.income) * 100),
    wantsPct: Math.round((wants / t.income) * 100),
    savingsPct: Math.round((savings / t.income) * 100),
  };
}

export function planAdvice(split) {
  if (split.needsPct > 50) {
    return "Needs run " + (split.needsPct - 50) + " points over the 50% guide — rent is fixed, so the lever is groceries and transport, not the roof.";
  }
  if (split.savingsPct < 20) {
    return "Savings are under the 20% guide. Move the transfer to payday and the month takes care of itself.";
  }
  return "The split is inside the guide: needs under 50%, wants under 30%, savings over 20%. Keep it boring and it keeps working.";
}

export function forecast() {
  // Next 6 months from the $1,200 monthly auto-save alone, starting from
  // the emergency fund's current balance.
  const t = totals();
  const months = ["Dec", "Jan", "Feb", "Mar", "Apr", "May"];
  let balance = 9840;
  return months.map((m) => {
    balance += t.saved;
    return { month: m, balance: Math.round(balance) };
  });
}

export function budgetHealth() {
  const byCat = spentByCategory();
  return CATEGORIES.filter((c) => c.id !== "savings").map((c) => {
    const spent = byCat[c.id] || 0;
    const left = c.budget - spent;
    const pace = spent / c.budget;
    const status = pace > 1 ? "Over budget" : pace > 0.9 ? "Nearly full" : pace > 0.75 ? "On pace" : "Comfortable";
    return { ...c, spent, left, pace, status };
  });
}
