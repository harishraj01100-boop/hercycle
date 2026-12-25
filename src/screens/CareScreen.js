import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Vibration,
  AppState,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { useApp, useCycle } from "../context/AppContext";
import { Card, Button, Chip } from "../components/ui";
import { colors } from "../theme";
import {
  analyzeBodyMetrics,
  cmToFeetInches,
  feetInchesToCm,
  recommendedWaterLiters,
} from "../lib/health";
import { ensurePermission, scheduleTimerEnd, cancelTimerEnd } from "../lib/notifications";

const DURATION = 20 * 60;

export default function CareScreen() {
  const { data, updateProfile } = useApp();
  const { isTodayPeriod } = useCycle();

  // Height & Weight calculator state
  const [unit, setUnit] = useState("cm"); // "cm" | "ft"
  const [heightCmText, setHeightCmText] = useState(String(data.profile.heightCm || 160));
  const initialFt = cmToFeetInches(data.profile.heightCm || 160);
  const [feetText, setFeetText] = useState(String(initialFt.feet));
  const [inchText, setInchText] = useState(String(initialFt.inches));
  const [weightText, setWeightText] = useState(String(data.profile.weightKg || 58));

  const heightCm =
    unit === "cm"
      ? Number(heightCmText)
      : feetInchesToCm(Number(feetText) || 0, Number(inchText) || 0);
  const weightKg = Number(weightText);
  const analysis = analyzeBodyMetrics(heightCm, weightKg);
  const dailyWater = recommendedWaterLiters(weightKg, isTodayPeriod);

  // Persist valid height & weight so Wellness water target updates live
  useEffect(() => {
    if (analysis && (data.profile.heightCm !== Math.round(heightCm) || data.profile.weightKg !== Number(weightKg.toFixed(1)))) {
      updateProfile({
        heightCm: Math.round(heightCm),
        weightKg: Number(weightKg.toFixed(1)),
      });
    }
  }, [heightCm, weightKg, Boolean(analysis)]);

  const switchUnit = (next) => {
    if (next === unit) return;
    if (next === "ft") {
      const fi = cmToFeetInches(Number(heightCmText) || 160);
      setFeetText(String(fi.feet));
      setInchText(String(fi.inches));
    } else {
      const cm = feetInchesToCm(Number(feetText) || 5, Number(inchText) || 3);
      setHeightCmText(String(cm));
    }
    setUnit(next);
  };

  // Heat pad timer state (preserved)
  const [secs, setSecs] = useState(DURATION);
  const [running, setRunning] = useState(false);
  const notifId = useRef(null);
  const endAtRef = useRef(null);

  const syncFromClock = () => {
    if (!endAtRef.current) return;
    const remaining = Math.max(0, Math.round((endAtRef.current - Date.now()) / 1000));
    setSecs(remaining);
    if (remaining === 0) {
      endAtRef.current = null;
      notifId.current = null;
      setRunning(false);
      if (Platform.OS !== "web") {
        Vibration.vibrate([0, 500, 250, 500]);
      }
    }
  };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(syncFromClock, 1000);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && running) {
        syncFromClock();
      }
    });
    return () => sub.remove();
  }, [running]);

  useEffect(() => {
    if (!running) return;
    activateKeepAwakeAsync("heatpad").catch(() => {});
    return () => {
      deactivateKeepAwake("heatpad").catch(() => {});
    };
  }, [running]);

  useEffect(() => {
    return () => {
      cancelTimerEnd(notifId.current);
    };
  }, []);

  const stopAlert = async () => {
    await cancelTimerEnd(notifId.current);
    notifId.current = null;
  };

  const start = async () => {
    if (secs === 0) return;
    endAtRef.current = Date.now() + secs * 1000;
    const ok = await ensurePermission().catch(() => false);
    if (ok) {
      notifId.current = await scheduleTimerEnd(secs).catch(() => null);
    }
    setRunning(true);
  };

  const pause = async () => {
    syncFromClock();
    endAtRef.current = null;
    await stopAlert();
    setRunning(false);
  };

  const reset = async () => {
    endAtRef.current = null;
    await stopAlert();
    setRunning(false);
    setSecs(DURATION);
  };

  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");

  // Map BMI 15..35 onto 0..100% scale indicator
  const bmiPct = analysis
    ? Math.max(2, Math.min(98, ((analysis.bmi - 15) / 20) * 100))
    : 50;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {/* Correct Height & Weight Checker */}
      <Card style={styles.bmiCard}>
        <View style={styles.bmiHeader}>
          <View style={styles.bmiIconWrap}>
            <Ionicons name="scale-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heading}>Correct Height & Weight</Text>
            <Text style={styles.subText}>
              Check your healthy weight range, BMI & daily water target.
            </Text>
          </View>
        </View>

        <View style={styles.unitRow}>
          <Chip label="cm" active={unit === "cm"} onPress={() => switchUnit("cm")} />
          <Chip label="ft / in" active={unit === "ft"} onPress={() => switchUnit("ft")} />
        </View>

        <View style={styles.inputsRow}>
          {unit === "cm" ? (
            <View style={styles.inputCol}>
              <Text style={styles.label}>Height (cm)</Text>
              <TextInput
                value={heightCmText}
                onChangeText={setHeightCmText}
                keyboardType="numeric"
                placeholder="160"
                placeholderTextColor={colors.mutedPlum}
                style={styles.input}
              />
            </View>
          ) : (
            <View style={[styles.inputCol, { flexDirection: "row" }]}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <Text style={styles.label}>Feet</Text>
                <TextInput
                  value={feetText}
                  onChangeText={setFeetText}
                  keyboardType="numeric"
                  placeholder="5"
                  placeholderTextColor={colors.mutedPlum}
                  style={styles.input}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Inches</Text>
                <TextInput
                  value={inchText}
                  onChangeText={setInchText}
                  keyboardType="numeric"
                  placeholder="3"
                  placeholderTextColor={colors.mutedPlum}
                  style={styles.input}
                />
              </View>
            </View>
          )}

          <View style={[styles.inputCol, { marginLeft: 10 }]}>
            <Text style={styles.label}>Weight (kg)</Text>
            <TextInput
              value={weightText}
              onChangeText={setWeightText}
              keyboardType="numeric"
              placeholder="58"
              placeholderTextColor={colors.mutedPlum}
              style={styles.input}
            />
          </View>
        </View>

        {analysis ? (
          <View style={styles.resultBox}>
            <View style={styles.resultTop}>
              <View>
                <Text style={styles.bmiNumber}>{analysis.bmi}</Text>
                <Text style={styles.bmiLabel}>BMI score</Text>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  analysis.tone === "good" && styles.badgeGood,
                  analysis.tone === "caution" && styles.badgeCaution,
                  analysis.tone === "warn" && styles.badgeWarn,
                ]}
              >
                <Text style={styles.statusText}>{analysis.category}</Text>
              </View>
            </View>

            {/* Simple visual BMI range bar */}
            <View style={styles.scaleWrap}>
              <View style={styles.scaleBar}>
                <View style={[styles.scaleSeg, { flex: 3.5, backgroundColor: "#F9D6E0" }]} />
                <View style={[styles.scaleSeg, { flex: 6.4, backgroundColor: "#D8EEDC" }]} />
                <View style={[styles.scaleSeg, { flex: 5.1, backgroundColor: "#FBE3C6" }]} />
                <View style={[styles.scaleSeg, { flex: 5, backgroundColor: "#F4B8C8" }]} />
              </View>
              <View style={[styles.scalePin, { left: `${bmiPct}%` }]} />
            </View>
            <View style={styles.scaleLabels}>
              <Text style={styles.scaleTxt}>15</Text>
              <Text style={styles.scaleTxt}>18.5</Text>
              <Text style={styles.scaleTxt}>25</Text>
              <Text style={styles.scaleTxt}>30</Text>
              <Text style={styles.scaleTxt}>35</Text>
            </View>

            <View style={styles.metricsGrid}>
              <View style={styles.metricTile}>
                <Text style={styles.metricVal}>
                  {analysis.minHealthyKg}–{analysis.maxHealthyKg} kg
                </Text>
                <Text style={styles.metricLbl}>Correct weight range</Text>
              </View>
              <View style={styles.metricTile}>
                <Text style={styles.metricVal}>{analysis.idealKg} kg</Text>
                <Text style={styles.metricLbl}>Ideal target</Text>
              </View>
              <View style={styles.metricTile}>
                <Text style={styles.metricVal}>{dailyWater} L / day</Text>
                <Text style={styles.metricLbl}>Daily water need</Text>
              </View>
            </View>

            <Text style={styles.adviceText}>{analysis.advice}</Text>
          </View>
        ) : (
          <Text style={styles.hint}>
            Enter a valid height (80–250 cm) and weight (20–250 kg) to calculate your healthy range.
          </Text>
        )}
      </Card>

      {/* Heat Pad Timer */}
      <Card>
        <Text style={styles.heading}>Heat pad timer</Text>
        <Text style={styles.time}>
          {mm}:{ss}
        </Text>
        <Button
          label={running ? "Pause" : secs === DURATION ? "Start" : secs === 0 ? "Done" : "Resume"}
          disabled={!running && secs === 0}
          onPress={running ? pause : start}
        />
        <Button variant="outline" label="Reset" onPress={reset} />
        <Text style={styles.hint}>
          You'll get a notification when the timer ends, even if the app is in the background.
        </Text>
      </Card>

      <Card>
        <Text style={styles.heading}>Safe heat pad use</Text>
        {[
          "Use a low setting.",
          "Keep a layer of cloth between the pad and your skin.",
          "Take a break when the timer ends and check your skin.",
          "Drink water, rest, and try a warm cup of ginger or chamomile tea.",
        ].map((t) => (
          <Text key={t} style={styles.body}>
            • {t}
          </Text>
        ))}
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            See a doctor if pain is severe, lasts a long time, or comes with heavy bleeding, fever,
            or dizziness.
          </Text>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  bmiCard: { borderWidth: 1.5, borderColor: colors.soft, backgroundColor: "#FFFDFE" },
  bmiHeader: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  bmiIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "700", marginBottom: 2 },
  subText: { color: colors.mutedPlum, fontSize: 12, lineHeight: 17 },
  unitRow: { flexDirection: "row", marginBottom: 6 },
  inputsRow: { flexDirection: "row", marginTop: 4 },
  inputCol: { flex: 1 },
  label: { color: colors.plum, fontSize: 12, fontWeight: "600", marginBottom: 4 },
  input: {
    borderWidth: 1.5,
    borderColor: colors.soft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    fontWeight: "600",
    color: colors.plum,
    backgroundColor: colors.cream,
  },
  resultBox: {
    backgroundColor: colors.cream,
    borderRadius: 14,
    padding: 12,
    marginTop: 14,
  },
  resultTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  bmiNumber: { fontSize: 32, fontWeight: "700", color: colors.plum },
  bmiLabel: { fontSize: 11, color: colors.mutedPlum },
  statusBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 5,
    backgroundColor: colors.blush,
  },
  badgeGood: { backgroundColor: "#D8EEDC" },
  badgeCaution: { backgroundColor: "#FBE3C6" },
  badgeWarn: { backgroundColor: colors.soft },
  statusText: { color: colors.plum, fontSize: 12, fontWeight: "700" },
  scaleWrap: { marginTop: 12, position: "relative", justifyContent: "center" },
  scaleBar: { flexDirection: "row", height: 10, borderRadius: 99, overflow: "hidden" },
  scaleSeg: { height: "100%" },
  scalePin: {
    position: "absolute",
    top: -3,
    width: 16,
    height: 16,
    borderRadius: 8,
    marginLeft: -8,
    backgroundColor: colors.plum,
    borderWidth: 2,
    borderColor: colors.white,
  },
  scaleLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  scaleTxt: { fontSize: 10, color: colors.mutedPlum },
  metricsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 12,
  },
  metricTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 6,
    marginHorizontal: 3,
    alignItems: "center",
  },
  metricVal: { fontSize: 12, fontWeight: "700", color: colors.plum, textAlign: "center" },
  metricLbl: { fontSize: 10, color: colors.mutedPlum, marginTop: 2, textAlign: "center" },
  adviceText: { fontSize: 12, color: colors.plum, marginTop: 10, lineHeight: 18 },
  time: {
    color: colors.plum,
    fontSize: 48,
    textAlign: "center",
    marginVertical: 12,
    fontVariant: ["tabular-nums"],
  },
  hint: { color: colors.plum, opacity: 0.7, fontSize: 12, marginTop: 10, lineHeight: 17 },
  body: { color: colors.plum, fontSize: 14, lineHeight: 22 },
  warning: { backgroundColor: colors.blush, borderRadius: 10, padding: 10, marginTop: 10 },
  warningText: { color: colors.plum, fontSize: 13, lineHeight: 19 },
});
