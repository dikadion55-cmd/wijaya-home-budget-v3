// Router and wiring: hash routes, active nav, and every button on the
// site — add a transaction, filter the list, save a budget, top up a
// goal, mark a bill paid, reset the household's own additions.
import { store } from "./state.js";
import { money } from "./format.js";
import {
  viewDashboard,
  viewTransactions,
  viewBudgets,
  viewGoals,
  viewBills,
  viewReports,
  viewPlanner,
  viewGuide,
  txnRow,
} from "./views.js";

const ROUTES = {
  "": viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  goals: viewGoals,
  bills: viewBills,
  reports: viewReports,
  planner: viewPlanner,
  guide: viewGuide,
};

const app = document.getElementById("app");

function route() {
  const name = location.hash.replace(/^#\/?/, "").split("/")[0];
  const view = ROUTES[name] || viewDashboard;
  app.innerHTML = view();
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === name);
  });
  window.scrollTo(0, 0);
  wire();
}

function wire() {
  // Add a transaction.
  const form = document.getElementById("add-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const desc = document.getElementById("f-desc").value.trim();
      const amount = Number(document.getElementById("f-amount").value);
      const kind = document.getElementById("f-kind").value;
      if (!desc || !amount || amount <= 0) return;
      store.addTransaction({
        id: "u" + Date.now(),
        date: document.getElementById("f-date").value || "2026-11-29",
        desc,
        cat: document.getElementById("f-cat").value,
        amount: kind === "in" ? amount : -amount,
      });
      document.getElementById("add-msg").textContent =
        "Added " + desc + " (" + money(kind === "in" ? amount : -amount) + "). The dashboard and budgets already include it.";
      route();
      const msg = document.getElementById("add-msg");
      if (msg) msg.textContent = "Added — the dashboard, budgets and reports already include it.";
    });
    bindTxnFilters();
  }

  // Remove a transaction.
  app.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.removeTransaction(btn.dataset.del);
      route();
    });
  });

  // Save an edited budget.
  app.querySelectorAll("[data-save-budget]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = app.querySelector(`[data-budget="${btn.dataset.saveBudget}"]`);
      const amount = Number(input.value);
      if (Number.isFinite(amount) && amount >= 0) {
        store.setBudget(btn.dataset.saveBudget, amount);
        route();
      }
    });
  });

  // Top up a savings goal.
  app.querySelectorAll("[data-topup]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.topUpGoal(btn.dataset.topup, Number(btn.dataset.amt));
      route();
    });
  });

  // Mark a bill paid.
  app.querySelectorAll("[data-pay]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.payBill(btn.dataset.pay);
      route();
    });
  });
}

function bindTxnFilters() {
  const search = document.getElementById("f-search");
  const filter = document.getElementById("f-filter");
  const sort = document.getElementById("f-sort");
  const body = document.getElementById("txn-body");
  const count = document.getElementById("txn-count");
  const totalEl = document.getElementById("txn-total");
  if (!search || !body) return;
  const apply = () => {
    const q = search.value.trim().toLowerCase();
    const cat = filter.value;
    let rows = [...body.querySelectorAll("tr")];
    rows.forEach((r) => {
      const okQ = !q || r.dataset.desc.includes(q);
      const okC = !cat || r.dataset.cat === cat;
      r.style.display = okQ && okC ? "" : "none";
    });
    const visible = rows.filter((r) => r.style.display !== "none");
    if (sort.value === "big") visible.sort((a, b) => b.dataset.amt - a.dataset.amt);
    else if (sort.value === "small") visible.sort((a, b) => a.dataset.amt - b.dataset.amt);
    else if (sort.value === "old") visible.sort((a, b) => (a.dataset.date < b.dataset.date ? -1 : 1));
    else visible.sort((a, b) => (a.dataset.date < b.dataset.date ? 1 : -1));
    visible.forEach((r) => body.appendChild(r));
    count.textContent = visible.length;
    const net = visible.reduce((s, r) => {
      const amt = Number(r.dataset.amt);
      return s + (r.querySelector(".pos") ? amt : -amt);
    }, 0);
    totalEl.textContent = "showing " + money(net) + " net";
  };
  search.addEventListener("input", apply);
  filter.addEventListener("change", apply);
  sort.addEventListener("change", apply);
  apply();
}

document.getElementById("reset-btn").addEventListener("click", () => {
  store.resetAll();
  route();
});

window.addEventListener("hashchange", route);
route();
