import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  periodStartsFrom,
  learnedCycleLength,
  predictionConfidence,
  cycleWindows,
  dayTypeFor,
} from "../lib/cycle";
import { addDays, fromKey } from "../lib/dates";

const STORAGE_KEY = "hercycle:v1";
const EMPTY = {
  cycleLength: 28,
  logs: {},
  reminders: { cycle: false, daily: false },
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(null);

  // Load saved data once. Defaults are merged in so older saves still work.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) {
          setData(EMPTY);
          return;
        }
        const parsed = JSON.parse(raw);
        setData({
          ...EMPTY,
          ...parsed,
          reminders: { ...EMPTY.reminders, ...(parsed.reminders || {}) },
          logs: parsed.logs || {},
        });
      })
      .catch(() => setData(EMPTY));
  }, []);

  // Save on every change
  useEffect(() => {
    if (data) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const value = useMemo(
    () => ({
      data,
      updateDay: (key, patch) =>
        setData((d) => ({
          ...d,
          logs: { ...d.logs, [key]: { ...d.logs[key], ...patch } },
        })),
      setCycleLength: (n) => setData((d) => ({ ...d, cycleLength: n })),
      setReminders: (patch) =>
        setData((d) => ({ ...d, reminders: { ...d.reminders, ...patch } })),
    }),
    [data]
  );

  if (!data) return null;
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);

// Derived cycle information, recalculated when data changes
export function useCycle() {
  const { data } = useApp();
  return useMemo(() => {
    const starts = periodStartsFrom(data.logs);
    const learned = learnedCycleLength(starts);
    const confidence = predictionConfidence(starts);
    const length =
      data.cycleLength === "auto" ? learned ?? 28 : data.cycleLength;
    const windows = cycleWindows(starts, length);
    const last = starts.length ? fromKey(starts[starts.length - 1]) : null;
    const nextPeriod = last ? addDays(last, length) : null;
    const nextOvulation = nextPeriod ? addDays(nextPeriod, -14) : null;
    return {
      starts,
      learned,
      confidence,
      length,
      nextPeriod,
      nextOvulation,
      dayType: (d) => dayTypeFor(d, windows, data.logs),
    };
  }, [data]);
}
