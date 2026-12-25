import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme";
import { fmtShort, monthLabel, startOfDay, toKey } from "../lib/dates";

const WEEK = ["S", "M", "T", "W", "T", "F", "S"];

const CELL_STYLES = {
  period: { bg: colors.primary, fg: colors.white, marker: "●", label: "Period day" },
  predicted: { bg: colors.soft, fg: colors.plum, marker: "○", label: "Predicted period day" },
  fertile: { bg: colors.blush, fg: colors.plum, marker: "·", label: "Fertile window" },
  ovulation: { bg: colors.plum, fg: colors.white, marker: "◆", label: "Estimated ovulation" },
  preview: { bg: colors.soft, fg: colors.plum, marker: "●", label: "Estimated period days" },
  none: { bg: colors.white, fg: colors.plum, marker: "", label: "" },
};

export default function MonthCalendar({
  month,
  onChangeMonth,
  selected,
  onSelectDate,
  getDayType,
  showLegend = true,
  disableFuture = false,
}) {
  const today = startOfDay();
  const todayKey = toKey(today);
  const selKey = selected ? toKey(selected) : null;

  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array(first.getDay()).fill(null),
    ...Array.from({ length: count }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const isCurrentOrFutureMonth =
    month.getFullYear() > today.getFullYear() ||
    (month.getFullYear() === today.getFullYear() && month.getMonth() >= today.getMonth());

  return (
    <View>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          onPress={() => onChangeMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          style={styles.navBtn}
        >
          <Text style={styles.nav}>‹</Text>
        </Pressable>
        <Text style={styles.monthText}>{monthLabel(month)}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          disabled={disableFuture && isCurrentOrFutureMonth}
          onPress={() => onChangeMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          style={[styles.navBtn, disableFuture && isCurrentOrFutureMonth && styles.navDisabled]}
        >
          <Text style={styles.nav}>›</Text>
        </Pressable>
      </View>

      <View style={styles.grid}>
        {WEEK.map((w, i) => (
          <Text key={i} style={styles.weekday}>
            {w}
          </Text>
        ))}
        {cells.map((d, i) => {
          if (!d) return <View key={i} style={styles.cell} />;
          const key = toKey(d);
          const type = (getDayType && getDayType(d)) || "none";
          const s = CELL_STYLES[type] || CELL_STYLES.none;
          const isSel = selKey === key;
          const isToday = key === todayKey;
          const isFuture = disableFuture && d > today;
          const a11y = [fmtShort(d), s.label, isToday ? "Today" : "", isSel ? "Selected" : ""]
            .filter(Boolean)
            .join(", ");

          return (
            <Pressable
              key={i}
              disabled={isFuture}
              onPress={() => onSelectDate(d)}
              accessibilityRole="button"
              accessibilityLabel={a11y}
              style={[
                styles.cell,
                styles.dayCell,
                { backgroundColor: s.bg },
                isToday && !isSel && styles.todayRing,
                isSel && styles.selected,
                isFuture && styles.futureCell,
              ]}
            >
              <Text
                style={{
                  color: s.fg,
                  fontWeight: isToday || isSel ? "700" : "400",
                  fontSize: 13,
                }}
              >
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

      {showLegend && (
        <View style={styles.legend}>
          <Legend color={colors.primary} fg={colors.white} marker="●" label="Period" />
          <Legend color={colors.soft} fg={colors.plum} marker="○" label="Predicted" />
          <Legend color={colors.blush} fg={colors.plum} marker="·" label="Fertile" />
          <Legend color={colors.plum} fg={colors.white} marker="◆" label="Ovulation" />
        </View>
      )}
    </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  navBtn: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 10,
  },
  navDisabled: {
    opacity: 0.25,
  },
  nav: { color: colors.primary, fontSize: 28, lineHeight: 30 },
  monthText: { color: colors.plum, fontSize: 16, fontWeight: "700" },
  grid: { flexDirection: "row", flexWrap: "wrap" },
  weekday: {
    width: "14.2857%",
    textAlign: "center",
    color: colors.mutedPlum,
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 6,
  },
  cell: { width: "14.2857%", aspectRatio: 1, padding: 2 },
  dayCell: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "transparent",
  },
  todayRing: { borderColor: colors.soft },
  selected: { borderColor: colors.plum },
  futureCell: { opacity: 0.35 },
  legend: { flexDirection: "row", flexWrap: "wrap", marginTop: 12, justifyContent: "center" },
  legendItem: { flexDirection: "row", alignItems: "center", marginHorizontal: 8, marginTop: 4 },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  dotMarker: { fontSize: 8, lineHeight: 10 },
  legendText: { color: colors.plum, fontSize: 12 },
});
