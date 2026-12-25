import React, { useEffect, useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, useCycle } from "../context/AppContext";
import { colors } from "../theme";
import { Card, Chip, Button } from "../components/ui";
import MonthCalendar from "../components/MonthCalendar";
import { toKey, fromKey, startOfDay, fmtShort } from "../lib/dates";
import { PERIOD_DURATIONS } from "../lib/health";
import {
  ensurePermission,
  scheduleCycleReminders,
  cancelReminders,
} from "../lib/notifications";

export default function HomeScreen() {
  const { data, updateDay, setCycleLength, setPeriodDuration, setReminders, resetOnboarding } =
    useApp();
  const {
    length,
    periodDuration,
    isIrregular,
    predictedRange,
    learned,
    confidence,
    lastPeriod,
    nextPeriod,
    nextOvulation,
    fertileStart,
    fertileEnd,
    alarmDate,
    daysUntilPeriod,
    daysUntilEarliest,
    daysUntilLatest,
    cycleDay,
    isTodayPeriod,
    dayType,
  } = useCycle();

  const [month, setMonth] = useState(startOfDay());
  const [selected, setSelected] = useState(startOfDay());
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const today = startOfDay();
  const selKey = toKey(selected);
  const selLog = data.logs[selKey] || {};

  const isPartner = data.profile.mode === "partner";
  const displayName = data.profile.name ? data.profile.name : "";

  const alarmAnchorDate = predictedRange ? predictedRange.earliest : nextPeriod;
  const nextPeriodKey = alarmAnchorDate ? toKey(alarmAnchorDate) : null;
  const nextOvKey = nextOvulation ? toKey(nextOvulation) : null;
  const cycleOn = data.reminders.cycle;
  const dailyOn = data.reminders.daily;

  // Keep scheduled reminders in sync with predictions, settings, and mode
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
          mode: data.profile.mode,
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [nextPeriodKey, nextOvKey, cycleOn, dailyOn, data.profile.mode]);

  const toggleFlow = (key) => updateDay(key, { flow: !data.logs[key]?.flow });

  // Build hero countdown copy (handles both regular & irregular cycles)
  const getCountdown = () => {
    if (isTodayPeriod) {
      return {
        big: cycleDay ? `Day ${cycleDay}` : "Active",
        unit: isPartner
          ? `of partner's period (usually ${periodDuration} days)`
          : `of your period (usually ${periodDuration} days)`,
        sub: nextPeriod
          ? isIrregular && predictedRange
            ? `Next window: ${fmtShort(predictedRange.earliest)} – ${fmtShort(predictedRange.latest)}`
            : `Next expected around ${fmtShort(nextPeriod)}`
          : "Stay hydrated, warm, and rest well today.",
      };
    }
    if (daysUntilPeriod === null) {
      return {
        big: "—",
        unit: "No date logged yet",
        sub: "Tap a day on the calendar below to start tracking.",
      };
    }
    if (isIrregular && predictedRange && daysUntilEarliest !== null && daysUntilLatest !== null) {
      if (daysUntilLatest < 0) {
        const late = Math.abs(daysUntilLatest);
        return {
          big: `${late}`,
          unit: `${late === 1 ? "day" : "days"} past window`,
          sub: `Window was ${fmtShort(predictedRange.earliest)} – ${fmtShort(predictedRange.latest)}`,
        };
      }
      if (daysUntilEarliest <= 0) {
        return {
          big: "Any day",
          unit: isPartner ? "Inside partner's expected window" : "Inside your expected window",
          sub: `Irregular window: ${fmtShort(predictedRange.earliest)} – ${fmtShort(
            predictedRange.latest
          )}`,
        };
      }
      return {
        big: `${daysUntilEarliest}–${daysUntilLatest}`,
        unit: "days window (irregular cycle)",
        sub: `Estimated between ${fmtShort(predictedRange.earliest)} and ${fmtShort(
          predictedRange.latest
        )}`,
      };
    }
    if (daysUntilPeriod === 0) {
      return {
        big: "Today",
        unit: isPartner ? "Partner's period expected" : "Period expected to start",
        sub: `Cycle day ${cycleDay ?? "—"} · ${length}-day cycle`,
      };
    }
    if (daysUntilPeriod < 0) {
      const late = Math.abs(daysUntilPeriod);
      return {
        big: `${late}`,
        unit: `${late === 1 ? "day" : "days"} past expected date`,
        sub: `Expected ${fmtShort(nextPeriod)} · Log when it starts below`,
      };
    }
    return {
      big: `${daysUntilPeriod}`,
      unit: `${daysUntilPeriod === 1 ? "day" : "days"} until ${
        isPartner ? "partner's next period" : "next period"
      }`,
      sub: `Expected ${fmtShort(nextPeriod)} · Usually ${periodDuration} days`,
    };
  };

  const countdown = getCountdown();
  const daysToAlarmTarget = predictedRange ? daysUntilEarliest : daysUntilPeriod;
  const isAlarmWindow =
    !isTodayPeriod && daysToAlarmTarget !== null && daysToAlarmTarget >= 0 && daysToAlarmTarget <= 2;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Greeting row */}
      <View style={styles.greetingRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.greeting}>Hi{displayName ? `, ${displayName}` : ""}</Text>
          <Text style={styles.modeTag}>
            {isPartner ? "Following partner's cycle" : "Tracking my cycle"}
            {isIrregular ? " · Irregular mode" : ""}
          </Text>
        </View>
        <Pressable
          onPress={resetOnboarding}
          accessibilityRole="button"
          accessibilityLabel="Edit setup questions"
          style={styles.setupBtn}
        >
          <Ionicons name="options-outline" size={16} color={colors.plum} />
          <Text style={styles.setupBtnText}>Setup</Text>
        </Pressable>
      </View>

      {/* Hero Countdown Card */}
      <View style={styles.heroCard}>
        <View style={styles.heroCircle}>
          <Text style={[styles.heroBig, countdown.big.length > 5 && { fontSize: 28 }]}>
            {countdown.big}
          </Text>
          <Text style={styles.heroUnit}>{countdown.unit}</Text>
        </View>
        <Text style={styles.heroSub}>{countdown.sub}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{cycleDay ? `Day ${cycleDay}` : "—"}</Text>
            <Text style={styles.statLbl}>Cycle day</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{periodDuration} d</Text>
            <Text style={styles.statLbl}>Period length</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statBox}>
            <Text style={styles.statVal}>{nextOvulation ? fmtShort(nextOvulation) : "—"}</Text>
            <Text style={styles.statLbl}>{isIrregular ? "Est. ovulation" : "Ovulation"}</Text>
          </View>
        </View>

        <Button
          label={
            isTodayPeriod
              ? "Remove today as a period day"
              : isPartner
              ? "Partner's period started today"
              : "Period started today"
          }
          onPress={() => toggleFlow(toKey(today))}
          style={styles.heroBtn}
        />
      </View>

      {/* 2-Day Before Period Alarm Card */}
      <Card style={[styles.alarmCard, isAlarmWindow && styles.alarmCardUrgent]}>
        <View style={styles.alarmHeader}>
          <View style={[styles.alarmIconWrap, isAlarmWindow && styles.alarmIconUrgent]}>
            <Ionicons
              name={cycleOn ? "alarm" : "alarm-outline"}
              size={22}
              color={isAlarmWindow ? colors.white : colors.primary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.alarmTitle}>
              {isAlarmWindow
                ? daysToAlarmTarget === 0
                  ? isIrregular
                    ? "Period Window Starts Today"
                    : "Period Alarm: Expected Today"
                  : `Period Alarm: ${daysToAlarmTarget} ${
                      daysToAlarmTarget === 1 ? "day" : "days"
                    } left!`
                : "2-Day Before Period Alarm"}
            </Text>
            <Text style={styles.alarmBody}>
              {alarmAnchorDate && alarmDate
                ? isAlarmWindow
                  ? isPartner
                    ? "Keep warm tea, snacks, and comfort care ready for your partner."
                    : "Keep a heat pad, water bottle, and period essentials handy."
                  : `Alert scheduled for ${fmtShort(alarmDate)} at 9:00 AM (2 days before ${
                      isIrregular ? "window start " : ""
                    }${fmtShort(alarmAnchorDate)}).`
                : "Select a period start date below to arm your 2-day alert."}
            </Text>
          </View>
        </View>

        <View style={styles.alarmActions}>
          <Chip
            label={cycleOn ? "2-day alarm: ON" : "2-day alarm: OFF"}
            active={cycleOn}
            onPress={() => setReminders({ cycle: !cycleOn })}
          />
          <Chip
            label={dailyOn ? "8 PM check-in: ON" : "8 PM check-in: OFF"}
            active={dailyOn}
            onPress={() => setReminders({ daily: !dailyOn })}
          />
        </View>
        {permissionDenied && (
          <Text style={styles.warningText}>
            {Platform.OS === "web"
              ? "In-app alarm banner is active here. Push notifications work on Android & iOS."
              : "Enable notifications in your phone settings to hear the 2-day alarm."}
          </Text>
        )}
      </Card>

      {/* Calendar directly beneath the countdown */}
      <Card>
        <View style={styles.sectionHeader}>
          <Text style={styles.heading}>Cycle Calendar</Text>
          <Pressable
            onPress={() => {
              const now = startOfDay();
              setMonth(now);
              setSelected(now);
            }}
          >
            <Text style={styles.todayLink}>Jump to today</Text>
          </Pressable>
        </View>

        <MonthCalendar
          month={month}
          onChangeMonth={setMonth}
          selected={selected}
          onSelectDate={setSelected}
          getDayType={dayType}
          showLegend
        />

        <View style={styles.selectedBar}>
          <Text style={styles.selectedText}>
            Selected: <Text style={styles.bold}>{fmtShort(selected)}</Text>
            {selLog.flow ? " · Period day" : ""}
          </Text>
          <Button
            variant={selLog.flow ? "outline" : "solid"}
            label={selLog.flow ? "Remove period day" : "Mark as period day"}
            onPress={() => toggleFlow(selKey)}
          />
        </View>

        {/* Expandable plain-English explanation of how predictions & ovulation work */}
        <Pressable
          onPress={() => setShowGuide((v) => !v)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showGuide }}
          style={styles.guideToggle}
        >
          <View style={styles.guideToggleLeft}>
            <Ionicons name="help-circle-outline" size={18} color={colors.primary} />
            <Text style={styles.guideToggleText}>How predictions & ovulation work</Text>
          </View>
          <Ionicons
            name={showGuide ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.mutedPlum}
          />
        </Pressable>

        {showGuide && (
          <View style={styles.guideBox}>
            <Text style={styles.guideItem}>
              <Text style={styles.bold}>● Period days:</Text> Days you mark as bleeding. Predicted
              periods shade <Text style={styles.bold}>{periodDuration} days</Text> (most girls have
              4–5 days, and you can adjust it below).
            </Text>
            <Text style={styles.guideItem}>
              <Text style={styles.bold}>○ Next period:</Text> Calculated by adding your cycle length
              ({length} days) to the first day of your last period. In{" "}
              <Text style={styles.bold}>Irregular</Text> mode, we show a flexible date window based
              on your shortest and longest cycles.
            </Text>
            <Text style={styles.guideItem}>
              <Text style={styles.bold}>◆ Ovulation day:</Text> When an ovary releases an egg —
              usually about <Text style={styles.bold}>14 days before</Text> your next period starts.
            </Text>
            <Text style={styles.guideItem}>
              <Text style={styles.bold}>· Fertile window:</Text> The{" "}
              <Text style={styles.bold}>5 days before ovulation through 1 day after</Text> (higher
              chance of pregnancy).
            </Text>

            {lastPeriod && nextPeriod && nextOvulation && fertileStart && fertileEnd && (
              <View style={styles.liveMathBox}>
                <Text style={styles.liveMathTitle}>Your current estimate</Text>
                <Text style={styles.liveMathText}>
                  Last start: <Text style={styles.bold}>{fmtShort(lastPeriod)}</Text> → Next period
                  around{" "}
                  <Text style={styles.bold}>
                    {isIrregular && predictedRange
                      ? `${fmtShort(predictedRange.earliest)}–${fmtShort(predictedRange.latest)}`
                      : fmtShort(nextPeriod)}
                  </Text>
                  {"\n"}Ovulation ≈ <Text style={styles.bold}>{fmtShort(nextOvulation)}</Text> (14
                  days before next start)
                  {"\n"}Fertile window ≈{" "}
                  <Text style={styles.bold}>
                    {fmtShort(fertileStart)} – {fmtShort(fertileEnd)}
                  </Text>
                </Text>
              </View>
            )}

            <Text style={styles.guideNote}>
              Remember: Every body is unique and predictions are helpful estimates — not medical
              advice or contraception.
            </Text>
          </View>
        )}
      </Card>

      {/* Cycle length, Irregular mode & Period duration */}
      <Card>
        <Text style={styles.heading}>Cycle Type & Length</Text>
        <View style={styles.row}>
          {[28, 30, 35, "auto", "irregular"].map((opt) => (
            <Chip
              key={String(opt)}
              label={
                opt === "auto"
                  ? "Learn from me"
                  : opt === "irregular"
                  ? "Irregular"
                  : `${opt} days`
              }
              active={data.cycleLength === opt}
              onPress={() => setCycleLength(opt)}
            />
          ))}
        </View>
        <Text style={styles.body}>
          In use:{" "}
          <Text style={styles.bold}>
            {isIrregular && predictedRange
              ? `Irregular (${predictedRange.minDays}–${predictedRange.maxDays} days, avg ${length} d)`
              : `${length} days`}
          </Text>
          {data.cycleLength === "auto" && !learned
            ? " (default until you log two periods)"
            : ""}
        </Text>
        <Text style={styles.confidence}>
          Prediction confidence: <Text style={styles.bold}>{confidence.level}</Text> —{" "}
          {confidence.reason}
        </Text>

        <Text style={styles.subHeading}>How many days does your period usually last?</Text>
        <View style={styles.row}>
          {PERIOD_DURATIONS.map((d) => (
            <Chip
              key={d}
              label={`${d} days`}
              active={periodDuration === d}
              onPress={() => setPeriodDuration(d)}
            />
          ))}
        </View>
        <Text style={styles.confidence}>
          Most periods last 4 to 5 days. Updating this adjusts the shaded predicted period days on
          your calendar.
        </Text>
      </Card>

      <Text style={styles.disclaimer}>
        Stored privately on this device. Predictions are estimates and not medical advice or
        contraception.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  greeting: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 22,
    color: colors.plum,
  },
  modeTag: { fontSize: 12, color: colors.mutedPlum, marginTop: 1 },
  setupBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.soft,
  },
  setupBtnText: { color: colors.plum, fontSize: 12, fontWeight: "600", marginLeft: 5 },
  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.blush,
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  heroCircle: {
    width: 178,
    height: 178,
    borderRadius: 89,
    backgroundColor: colors.blush,
    borderWidth: 6,
    borderColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  heroBig: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 38,
    color: colors.plum,
    fontWeight: "700",
    textAlign: "center",
  },
  heroUnit: {
    fontSize: 12,
    color: colors.plum,
    textAlign: "center",
    marginTop: 2,
    fontWeight: "600",
  },
  heroSub: {
    fontSize: 13,
    color: colors.mutedPlum,
    marginTop: 10,
    textAlign: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    marginTop: 14,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.blush,
  },
  statBox: { flex: 1, alignItems: "center" },
  statVal: { fontSize: 14, fontWeight: "700", color: colors.plum },
  statLbl: { fontSize: 11, color: colors.mutedPlum, marginTop: 2 },
  statDivider: { width: 1, height: 26, backgroundColor: colors.blush },
  heroBtn: { width: "100%", marginTop: 14 },
  alarmCard: {
    borderWidth: 1.5,
    borderColor: colors.soft,
    backgroundColor: "#FFFDFE",
  },
  alarmCardUrgent: {
    borderColor: colors.primary,
    backgroundColor: colors.blush,
  },
  alarmHeader: { flexDirection: "row", alignItems: "flex-start" },
  alarmIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  alarmIconUrgent: {
    backgroundColor: colors.primary,
  },
  alarmTitle: { fontSize: 15, fontWeight: "700", color: colors.plum },
  alarmBody: { fontSize: 13, color: colors.plum, opacity: 0.85, marginTop: 3, lineHeight: 18 },
  alarmActions: { flexDirection: "row", flexWrap: "wrap", marginTop: 10 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "700" },
  subHeading: { color: colors.plum, fontSize: 14, fontWeight: "700", marginTop: 14 },
  todayLink: { color: colors.primary, fontSize: 13, fontWeight: "600" },
  selectedBar: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  selectedText: { color: colors.plum, fontSize: 14, marginBottom: 4 },
  guideToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  guideToggleLeft: { flexDirection: "row", alignItems: "center" },
  guideToggleText: { color: colors.primary, fontSize: 13, fontWeight: "700", marginLeft: 6 },
  guideBox: {
    backgroundColor: colors.cream,
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
  },
  guideItem: { color: colors.plum, fontSize: 12.5, lineHeight: 18, marginBottom: 6 },
  liveMathBox: {
    backgroundColor: colors.blush,
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
    marginBottom: 6,
  },
  liveMathTitle: { color: colors.plum, fontSize: 12, fontWeight: "700", marginBottom: 3 },
  liveMathText: { color: colors.plum, fontSize: 12, lineHeight: 18 },
  guideNote: { color: colors.mutedPlum, fontSize: 11, fontStyle: "italic", lineHeight: 16 },
  row: { flexDirection: "row", flexWrap: "wrap", marginTop: 8, marginBottom: 6 },
  body: { color: colors.plum, fontSize: 14, marginVertical: 4, lineHeight: 20 },
  confidence: { color: colors.mutedPlum, fontSize: 12, marginTop: 2, lineHeight: 17 },
  bold: { fontWeight: "700" },
  warningText: { color: colors.primary, fontSize: 12, marginTop: 6, lineHeight: 17 },
  disclaimer: {
    color: colors.plum,
    opacity: 0.65,
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 16,
  },
});
