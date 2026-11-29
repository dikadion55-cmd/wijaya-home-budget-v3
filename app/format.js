// Money and date formatting helpers. One place, so every view spells
// the same amount the same way.
export function money(n) {
  const neg = n < 0;
  const abs = Math.abs(n);
  const s = abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (neg ? "-$" : "$") + s;
}

export function money0(n) {
  const neg = n < 0;
  return (neg ? "-$" : "$") + Math.abs(Math.round(n)).toLocaleString("en-US");
}

export function pct(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function shortDate(iso) {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function monthName(iso) {
  return shortDate(iso);
}

export function finishMonth(saved, target, monthly) {
  if (monthly <= 0) return "—";
  const left = target - saved;
  if (left <= 0) return "Done";
  const months = Math.ceil(left / monthly);
  const now = new Date(2026, 10, 29); // November 2026
  const end = new Date(now.getFullYear(), now.getMonth() + months, 1);
  return end.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}
