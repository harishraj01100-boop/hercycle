// All dates are handled in local time to avoid timezone shifts.
export const startOfDay = (d = new Date()) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const addDays = (d, n) => {
  const x = startOfDay(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const diffDays = (a, b) =>
  Math.round((startOfDay(b) - startOfDay(a)) / 86400000);

// "2026-12-25" style key, built from local date parts
export const toKey = (d) => {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
};

export const fromKey = (k) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const fmtShort = (d) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const monthLabel = (d) =>
  d.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
