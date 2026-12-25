import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from "react-native";
import { useApp, useCycle } from "../context/AppContext";
import { colors } from "../theme";
import { Card, Chip, Button } from "../components/ui";
import { toKey, fromKey, startOfDay, fmtShort, monthLabel } from "../lib/dates";
import {
  ensurePermission,
  scheduleCycleReminders,
  cancelReminders,
} from "../lib/notifications";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

const CELL = {
  period: { bg: colors.primary, fg: colors.white, marker: "●", label: "Period day" },
  predicted: { bg: colors.soft, fg: colors.plum, marker: "○", label: "Predicted period day" },
  fertile: { bg: colors.blush, fg: colors.plum, marker: "·", label: "Fertile window" },
  ovulation: { bg: colors.plum, fg: colors.white, marker: "◆", label: "Estimated ovulation" },
  none: { bg: colors.white, fg: colors.plum, marker: "", label: "" },
};

export default function CalendarScreen() {
  const { data, updateDay, setCycleLength, setReminders } = useApp();
  const { length, learned, confidence, nextPeriod, nextOvulation, dayType } = useCycle();
  const [month, setMonth] = useState(startOfDay());
  const [selected, setSelected] = useState(startOfDay());
  const [permissionDenied, setPermissionDenied] = useState(false);

  const today = startOfDay();
  const selKey = toKey(selected);
  const selLog = data.logs[selKey] || {};

  const nextPeriodKey = nextPeriod ? toKey(nextPeriod) : null;
  const nextOvKey = nextOvulation ? toKey(nextOvulation) : null;
  const cycleOn = data.reminders.cycle;
  const dailyOn = data.reminders.daily;

  // Keep scheduled reminders in line with the latest predictions and settings
  useEffect(() => {
    if (!cycleOn && !dailyOn) {
      setPermissionDenied(false);
      cancelReminders().catch(() => {});
      return;
    }
    let active = true;
    ensurePermission()
      .then((ok) => {
        if (!active) return;
        setPermissionDenied(!ok);
        if (!ok) return;
        return scheduleCycleReminders({
          nextPeriod: nextPeriodKey ? fromKey(nextPeriodKey) : null,
          nextOvulation: nextOvKey ? fromKey(nextOvKey) : null,
          cycleOn,
          dailyOn,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [nextPeriodKey, nextOvKey, cycleOn, dailyOn]);

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array(first.getDay()).fill(null),
    ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const toggleFlow = (key) => updateDay(key, { flow: !data.logs[key]?.flow });

  const cycleOptions = [28, 35, "auto"];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.row}>
          {cycleOptions.map((opt) => (
            <Chip
              key={String(opt)}
              label={opt === "auto" ? "Learn from me" : `${opt} days`}
              active={data.cycleLength === opt}
              onPress={() => setCycleLength(opt)}
            />
          ))}
        </View>
        <Text style={styles.body}>
          Cycle length in use: <Text style={styles.bold}>{length} days</Text>
          {data.cycleLength === "auto" && !learned ? " (default until you log two periods)" : ""}
        </Text>
        {nextPeriod ? (
          <>
            <Text style={styles.body}>
              Next period about <Text style={styles.bold}>{fmtShort(nextPeriod)}</Text>. Ovulation
              about <Text style={styles.bold}>{fmtShort(nextOvulation)}</Text>.
            </Text>
            <Text style={styles.confidence}>
              Prediction confidence: <Text style={styles.bold}>{confidence.level}</Text> — {confidence.reason}
            </Text>
          </>
        ) : (
          <Text style={styles.body}>Mark your period days below to see predictions.</Text>
        )}
        <Button
          label={data.logs[toKey(today)]?.flow ? "Remove today as a period day" : "Period started today"}
          onPress={() => toggleFlow(toKey(today))}
        />
      </Card>

      <Card>
        <Text style={styles.heading}>Reminders</Text>
        <View style={styles.row}>
          <Chip
            label={cycleOn ? "Cycle reminders: on" : "Cycle reminders: off"}
            active={cycleOn}
            onPress={() => setReminders({ cycle: !cycleOn })}
          />
          <Chip
            label={dailyOn ? "Daily check-in: on" : "Daily check-in: off"}
            active={dailyOn}
            onPress={() => setReminders({ daily: !dailyOn })}
          />
        </View>
        {permissionDenied ? (
          <Text style={styles.warningText}>
            {Platform.OS === "web"
              ? "Scheduled notifications are available on the Android and iOS app."
              : "Notifications are turned off in your phone settings. Enable them to receive reminders."}
          </Text>
        ) : (
          <Text style={styles.hint}>
            Cycle reminders arrive 2 days before your period and on your estimated ovulation day.
            The check-in reminder arrives at 8 PM.
          </Text>
        )}
      </Card>

      <Card>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          >
            <Text style={styles.nav}>‹</Text>
          </Pressable>
          <Text style={styles.monthText}>{monthLabel(month)}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          >
            <Text style={styles.nav}>›</Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {WEEK.map((w, i) => (
            <Text key={i} style={styles.weekday}>{w}</Text>
          ))}
          {cells.map((d, i) => {
            if (!d) return <View key={i} style={styles.cell} />;
            const type = dayType(d) || "none";
            const s = CELL[type];
            const isSel = toKey(d) === selKey;
            const isToday = toKey(d) === toKey(today);
            const a11y = [fmtShort(d), s.label, isToday ? "Today" : "", isSel ? "Selected" : ""]
              .filter(Boolean)
              .join(", ");
            return (
              <Pressable
                key={i}
                onPress={() => setSelected(d)}
                accessibilityRole="button"
                accessibilityLabel={a11y}
                style={[styles.cell, styles.dayCell, { backgroundColor: s.bg }, isSel && styles.selected]}
              >
                <Text style={{ color: s.fg, fontWeight: isToday ? "700" : "400", fontSize: 13 }}>
                  {d.getDate()}
                </Text>
                {s.marker ? (
                  <Text style={{ color: s.fg, fontSize: 8, lineHeight: 9 }}>{s.marker}</Text>
                ) : (
                  <View style={{ height: 9 }} />
                )}
              </Pressable>
            );
          })}
        </View>

        <View style={styles.legend}>
          <Legend color={colors.primary} fg={colors.white} marker="●" label="Period" />
          <Legend color={colors.soft} fg={colors.plum} marker="○" label="Predicted" />
          <Legend color={colors.blush} fg={colors.plum} marker="·" label="Fertile" />
          <Legend color={colors.plum} fg={colors.white} marker="◆" label="Ovulation" />
        </View>
      </Card>

      <Card>
        <Text style={styles.heading}>Selected: {fmtShort(selected)}</Text>
        <Button
          variant={selLog.flow ? "outline" : "solid"}
          label={selLog.flow ? "Remove period day" : "Mark as period day"}
          onPress={() => toggleFlow(selKey)}
        />
        <Text style={styles.hint}>
          Mark each day of your period. Start and end dates are worked out automatically.
        </Text>
      </Card>

      <Text style={styles.disclaimer}>
        Stored privately on this device. Predictions are estimates and not medical advice or contraception.
      </Text>
    </ScrollView>
  );
}

function Legend({ color, fg, marker, label }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.dot, { backgroundColor: color }]}>
        <Text style={[styles.dotMarker, { color: fg }]}>{marker}</Text>
      </View>
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  row: { flexDirection: "row", flexWrap: "wrap", marginBottom: 8 },
  body: { color: colors.plum, fontSize: 14, marginVertical: 4, lineHeight: 20 },
  confidence: { color: colors.plum, fontSize: 12, opacity: 0.85, marginTop: 2, marginBottom: 4 },
  bold: { fontWeight: "700" },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "600", marginBottom: 8 },
  hint: { color: colors.plum, opacity: 0.7, fontSize: 12, marginTop: 8, lineHeight: 17 },
  warningText: { color: colors.primary, fontSize: 12, marginTop: 8, lineHeight: 17 },
  header: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8,
  },
  nav: { color: colors.primary, fontSize: 28, paddingHorizontal: 12 },
  monthText: { color: colors.plum, fontSize: 16, fontWeight: "600" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: {
    width: "14.2857%", textAlign: "center", color: colors.plum, opacity: 0.6, fontSize: 12, marginBottom: 4,
  },
  cell: { width: "14.2857%", aspectRatio: 1, padding: 2 },
  dayCell: {
    alignItems: "center", justifyContent: "center", borderRadius: 10, borderWidth: 2, borderColor: "transparent",
  },
  selected: { borderColor: colors.plum },
  legend: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  legendItem: { flexDirection: "row", alignItems: "center", marginRight: 12, marginTop: 4 },
  dot: {
    width: 14, height: 14, borderRadius: 7, marginRight: 5,
    alignItems: "center", justifyContent: "center",
  },
  dotMarker: { fontSize: 8, lineHeight: 10 },
  legendText: { color: colors.plum, fontSize: 12 },
  disclaimer: {
    color: colors.plum, opacity: 0.65, fontSize: 11, textAlign: "center", marginTop: 4, lineHeight: 16,
  },
});
