import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  periodStartsFrom,
  learnedCycleLength,
  predictionConfidence,
  cycleWindows,
  dayTypeFor,
  PERIOD_DAYS,
} from "../lib/cycle";
import { addDays, diffDays, fromKey, startOfDay, toKey } from "../lib/dates";

const STORAGE_KEY = "hercycle:v1";
const EMPTY = {
  cycleLength: 28,
  logs: {},
  reminders: { cycle: true, daily: false },
  profile: {
    onboarded: false,
    name: "",
    mode: "self", // "self" | "partner"
    initialSymptoms: [],
    heightCm: 160,
    weightKg: 58,
  },
  waterLogs: {},
  doneExercises: {},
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
          profile: { ...EMPTY.profile, ...(parsed.profile || {}) },
          logs: parsed.logs || {},
          waterLogs: parsed.waterLogs || {},
          doneExercises: parsed.doneExercises || {},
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
      updateProfile: (patch) =>
        setData((d) => ({ ...d, profile: { ...d.profile, ...patch } })),
      completeOnboarding: ({ name, mode, lastPeriodDate, symptoms, cycleLength }) =>
        setData((d) => {
          const nextLogs = { ...d.logs };
          if (lastPeriodDate) {
            for (let i = 0; i < PERIOD_DAYS; i++) {
              const k = toKey(addDays(lastPeriodDate, i));
              nextLogs[k] = { ...nextLogs[k], flow: true };
            }
          }
          const todayKey = toKey(startOfDay());
          const cleanedSymptoms = (symptoms || []).filter((s) => s !== "none");
          if (cleanedSymptoms.length > 0) {
            const patch = { symptoms: cleanedSymptoms };
            if (cleanedSymptoms.includes("cravings") && !nextLogs[todayKey]?.craving) {
              patch.craving = "Sweet";
            }
            if (cleanedSymptoms.includes("cramps") && !nextLogs[todayKey]?.cramps?.length) {
              patch.cramps = ["lower-belly"];
            }
            nextLogs[todayKey] = { ...nextLogs[todayKey], ...patch };
          }
          return {
            ...d,
            cycleLength: cycleLength ?? d.cycleLength,
            logs: nextLogs,
            reminders: { ...d.reminders, cycle: true },
            profile: {
              ...d.profile,
              onboarded: true,
              name: (name || "").trim(),
              mode: mode || "self",
              initialSymptoms: symptoms || [],
            },
          };
        }),
      resetOnboarding: () =>
        setData((d) => ({ ...d, profile: { ...d.profile, onboarded: false } })),
      setWaterForDay: (key, liters) =>
        setData((d) => ({
          ...d,
          waterLogs: {
            ...d.waterLogs,
            [key]: Math.max(0, Number(liters.toFixed(2))),
          },
        })),
      toggleExerciseDone: (key, exerciseId) =>
        setData((d) => {
          const list = d.doneExercises[key] || [];
          const next = list.includes(exerciseId)
            ? list.filter((id) => id !== exerciseId)
            : [...list, exerciseId];
          return {
            ...d,
            doneExercises: { ...d.doneExercises, [key]: next },
          };
        }),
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
    const today = startOfDay();
    const starts = periodStartsFrom(data.logs);
    const learned = learnedCycleLength(starts);
    const confidence = predictionConfidence(starts);
    const length =
      data.cycleLength === "auto" ? learned ?? 28 : data.cycleLength;
    const windows = cycleWindows(starts, length);
    const last = starts.length ? fromKey(starts[starts.length - 1]) : null;
    const nextPeriod = last ? addDays(last, length) : null;
    const nextOvulation = nextPeriod ? addDays(nextPeriod, -14) : null;
    const alarmDate = nextPeriod ? addDays(nextPeriod, -2) : null;
    const daysUntilPeriod = nextPeriod ? diffDays(today, nextPeriod) : null;
    const daysUntilAlarm = alarmDate ? diffDays(today, alarmDate) : null;
    const cycleDay = last ? Math.max(1, diffDays(last, today) + 1) : null;
    const isTodayPeriod = Boolean(data.logs[toKey(today)]?.flow);
    return {
      starts,
      learned,
      confidence,
      length,
      lastPeriod: last,
      nextPeriod,
      nextOvulation,
      alarmDate,
      daysUntilPeriod,
      daysUntilAlarm,
      cycleDay,
      isTodayPeriod,
      dayType: (d) => dayTypeFor(d, windows, data.logs),
    };
  }, [data]);
}
