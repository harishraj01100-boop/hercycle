import { toKey, fromKey, addDays, diffDays } from "./dates";

export const PERIOD_DAYS = 5;

// A period start is a flow day whose previous day was not a flow day.
export function periodStartsFrom(logs) {
  const flowKeys = Object.keys(logs)
    .filter((k) => logs[k]?.flow)
    .sort();
  return flowKeys.filter((k) => !logs[toKey(addDays(fromKey(k), -1))]?.flow);
}

// Recent realistic cycle lengths (gaps between consecutive period starts).
function recentGaps(starts) {
  const gaps = [];
  for (let i = 1; i < starts.length; i++) {
    gaps.push(diffDays(fromKey(starts[i - 1]), fromKey(starts[i])));
  }
  return gaps.slice(-6).filter((g) => g >= 21 && g <= 45);
}

// Average of the last six realistic cycle gaps.
export function learnedCycleLength(starts) {
  const recent = recentGaps(starts);
  if (!recent.length) return null;
  return Math.round(recent.reduce((a, b) => a + b, 0) / recent.length);
}

// Simple confidence estimate based on number of logged cycles and regularity.
export function predictionConfidence(starts) {
  const gaps = recentGaps(starts);
  if (gaps.length === 0) {
    return {
      level: "Low",
      reason: "Log at least two periods so Hercycle can learn your pattern.",
    };
  }
  if (gaps.length < 3) {
    return {
      level: "Medium",
      reason: `Based on ${gaps.length} cycle${gaps.length > 1 ? "s" : ""}. Estimates improve as you log more.`,
    };
  }
  const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const maxSpread = Math.max(...gaps.map((g) => Math.abs(g - avg)));
  if (maxSpread <= 3) {
    return {
      level: "High",
      reason: `Your last ${gaps.length} cycles have been steady.`,
    };
  }
  return {
    level: "Medium",
    reason: `Your cycle length varies slightly across the last ${gaps.length} cycles.`,
  };
}

// Actual cycles plus three predicted ones. Ovulation is 14 days before the next start.
export function cycleWindows(starts, length) {
  const anchors = starts.map((k) => ({ start: fromKey(k), predicted: false }));
  if (anchors.length) {
    const last = anchors[anchors.length - 1].start;
    for (let k = 1; k <= 3; k++) {
      anchors.push({ start: addDays(last, k * length), predicted: true });
    }
  }
  return anchors.map((a, i) => {
    const next = anchors[i + 1];
    const ovulation = next
      ? addDays(next.start, -14)
      : addDays(a.start, length - 14);
    return { ...a, ovulation };
  });
}

export function dayTypeFor(d, windows, logs) {
  if (logs[toKey(d)]?.flow) return "period";
  for (const w of windows) {
    const fromStart = diffDays(w.start, d);
    if (w.predicted && fromStart >= 0 && fromStart < PERIOD_DAYS) {
      return "predicted";
    }
    const diff = diffDays(w.ovulation, d);
    if (diff === 0) return "ovulation";
    if (diff >= -5 && diff <= 1) return "fertile";
  }
  return null;
}
