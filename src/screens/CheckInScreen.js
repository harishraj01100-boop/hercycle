import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, useCycle } from "../context/AppContext";
import { toKey, startOfDay, fmtShort } from "../lib/dates";
import {
  ONBOARDING_SYMPTOMS,
  MOOD_OPTIONS,
  CRAVING_OPTIONS,
  MOOD_TIPS,
  CRAVING_TIPS,
  LOOSE_MOTION_TIPS,
  SYMPTOM_FOLLOWUPS,
  PERIOD_EXERCISES,
  recommendedWaterLiters,
} from "../lib/health";
import { Card, Chip } from "../components/ui";
import CrampMap, { ZONES } from "../components/CrampMap";
import { colors } from "../theme";

const STRESS_TIP =
  "High stress. Try four slow breaths in and six out, sip warm water, or take a short walk.";

const LOOSE_MOTION_OPTIONS = [
  { id: "no", label: "No" },
  { id: "mild", label: "Mild" },
  { id: "yes", label: "Yes" },
];

const ZONE_LABELS = Object.fromEntries(ZONES.map((z) => [z.id, z.label]));

export default function CheckInScreen() {
  const { data, updateDay, setWaterForDay, toggleExerciseDone } = useApp();
  const { isTodayPeriod } = useCycle();
  const key = toKey(startOfDay());
  const log = data.logs[key] || {};
  const stress = log.stress || 3;
  const symptoms = log.symptoms || [];
  const selectedCramps = log.cramps || [];
  const looseMotion = log.looseMotion || null;
  const doneExercises = data.doneExercises[key] || [];
  const targetWater = recommendedWaterLiters(data.profile.weightKg || 58, isTodayPeriod);
  const currentWater = data.waterLogs[key] || 0;

  // Instant pop-up banner shown right at the top when any mood/symptom/craving is tapped
  const [popup, setPopup] = useState(null);

  const showPopup = (title, text) => {
    if (!text) return;
    setPopup({ title, text });
  };

  const setStress = (n) => {
    const next = Math.min(5, Math.max(1, n));
    updateDay(key, { stress: next });
    if (next >= 4) {
      showPopup("High stress check", STRESS_TIP);
    }
  };

  const handleMood = (m) => {
    updateDay(key, { mood: m });
    const info = MOOD_TIPS[m.toLowerCase()];
    if (info) showPopup(info.title, info.text);
  };

  const handleCraving = (c) => {
    updateDay(key, { craving: c });
    const tip = c !== "None" ? CRAVING_TIPS[c.toLowerCase()] : null;
    if (tip) showPopup(`${c} craving tip`, tip);
  };

  const handleLooseMotion = (optId) => {
    updateDay(key, { looseMotion: optId });
    const info = LOOSE_MOTION_TIPS[optId];
    if (info) {
      showPopup(info.title, info.text);
    } else {
      showPopup("Good to hear", "No loose motion logged today. Keep sipping steady water!");
    }
  };

  const toggleSymptom = (id) => {
    if (id === "none") {
      const next = symptoms.includes("none") ? [] : ["none"];
      updateDay(key, { symptoms: next });
      if (next.length) {
        const info = SYMPTOM_FOLLOWUPS.none;
        showPopup(info.label, `${info.food} ${info.tip}`);
      }
      return;
    }
    const withoutNone = symptoms.filter((x) => x !== "none");
    const adding = !withoutNone.includes(id);
    const next = adding ? [...withoutNone, id] : withoutNone.filter((x) => x !== id);
    updateDay(key, { symptoms: next });
    if (adding && SYMPTOM_FOLLOWUPS[id]) {
      const info = SYMPTOM_FOLLOWUPS[id];
      showPopup(`${info.label} follow-up`, `${info.food} ${info.tip}`);
    }
  };

  const moodInfo = log.mood ? MOOD_TIPS[log.mood.toLowerCase()] : null;
  const cravingTip =
    log.craving && log.craving !== "None" ? CRAVING_TIPS[log.craving.toLowerCase()] : null;
  const looseMotionInfo = looseMotion ? LOOSE_MOTION_TIPS[looseMotion] : null;

  // Suggest exercises relevant to the exact zones tapped on the Cramp Map
  const suggestedExercises =
    selectedCramps.length > 0
      ? PERIOD_EXERCISES.filter((ex) => ex.helps.some((z) => selectedCramps.includes(z)))
      : [];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Instant interactive pop-up message card when an option is tapped */}
      {popup && (
        <View style={styles.popupBanner} accessibilityLiveRegion="polite">
          <View style={styles.popupIconWrap}>
            <Ionicons name="sparkles" size={18} color={colors.white} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.popupTitle}>{popup.title}</Text>
            <Text style={styles.popupText}>{popup.text}</Text>
          </View>
          <Pressable
            onPress={() => setPopup(null)}
            accessibilityRole="button"
            accessibilityLabel="Dismiss message"
            style={styles.popupClose}
          >
            <Ionicons name="close" size={18} color={colors.plum} />
          </Pressable>
        </View>
      )}

      <Card>
        <Text style={styles.heading}>Today, {fmtShort(startOfDay())}</Text>

        {/* Mood */}
        <Text style={styles.label}>Mood</Text>
        <View style={styles.row}>
          {MOOD_OPTIONS.map((m) => (
            <Chip
              key={m}
              label={m}
              active={log.mood === m}
              onPress={() => handleMood(m)}
            />
          ))}
        </View>
        {moodInfo && <Tip title={moodInfo.title} text={moodInfo.text} />}

        {/* Period Symptoms */}
        <Text style={styles.label}>Period Symptoms</Text>
        <View style={styles.row}>
          {ONBOARDING_SYMPTOMS.map((s) => (
            <Chip
              key={s.id}
              label={s.label}
              active={symptoms.includes(s.id)}
              onPress={() => toggleSymptom(s.id)}
            />
          ))}
        </View>

        {/* Inline wellness follow-up right inside Check-in below symptoms */}
        {symptoms.length > 0 && (
          <View style={styles.followupCard}>
            <View style={styles.followupHeader}>
              <Ionicons name="heart-circle-outline" size={20} color={colors.primary} />
              <Text style={styles.followupHeading}>Following up your symptoms</Text>
            </View>
            {symptoms.map((id) => {
              const info = SYMPTOM_FOLLOWUPS[id];
              if (!info) return null;
              return (
                <View key={id} style={styles.followupItem}>
                  <Text style={styles.followupLabel}>{info.label}</Text>
                  <Text style={styles.followupText}>
                    <Text style={styles.bold}>Food: </Text>
                    {info.food}
                  </Text>
                  <Text style={styles.followupText}>
                    <Text style={styles.bold}>Care: </Text>
                    {info.tip}
                  </Text>
                </View>
              );
            })}
          </View>
        )}

        {/* Cravings (now includes Spicy) */}
        <Text style={styles.label}>Cravings</Text>
        <View style={styles.row}>
          {CRAVING_OPTIONS.map((c) => (
            <Chip
              key={c}
              label={c}
              active={log.craving === c}
              onPress={() => handleCraving(c)}
            />
          ))}
        </View>
        {cravingTip && <Tip text={cravingTip} />}

        {/* Loose motion check */}
        <Text style={styles.label}>Do you have loose motion?</Text>
        <View style={styles.row}>
          {LOOSE_MOTION_OPTIONS.map((opt) => (
            <Chip
              key={opt.id}
              label={opt.label}
              active={looseMotion === opt.id}
              onPress={() => handleLooseMotion(opt.id)}
            />
          ))}
        </View>
        {looseMotionInfo && (
          <Tip
            title={looseMotionInfo.title}
            text={looseMotionInfo.text}
            urgent={looseMotion === "yes"}
          />
        )}

        {/* Quick Water Log */}
        <Text style={styles.label}>
          Water today: {currentWater.toFixed(2)} / {targetWater} L
          {looseMotion === "mild" || looseMotion === "yes" ? " (+0.5 L suggested)" : ""}
        </Text>
        <View style={styles.row}>
          <Chip
            label="+250 ml glass"
            active
            onPress={() => setWaterForDay(key, currentWater + 0.25)}
          />
          <Chip
            label="+500 ml bottle"
            onPress={() => setWaterForDay(key, currentWater + 0.5)}
          />
        </View>

        {/* Stress */}
        <Text style={styles.label}>Stress: {stress} / 5</Text>
        <View style={styles.row}>
          <Chip
            label="−"
            accessibilityLabel="Decrease stress"
            onPress={() => setStress(stress - 1)}
          />
          <Chip
            label="+"
            accessibilityLabel="Increase stress"
            onPress={() => setStress(stress + 1)}
          />
        </View>
        {stress >= 4 && <Tip text={STRESS_TIP} />}
      </Card>

      {/* Cramp map + automatic exercise suggestions relevant to tapped areas */}
      <Card>
        <Text style={styles.heading}>Where do you feel cramps?</Text>
        <Text style={styles.hint}>
          Tap the area(s) where you feel pain to get matching relief exercises below.
        </Text>
        <CrampMap
          selected={selectedCramps}
          onChange={(cramps) => {
            updateDay(key, { cramps });
            if (cramps.length > selectedCramps.length) {
              const newest = cramps[cramps.length - 1];
              const match = PERIOD_EXERCISES.find((e) => e.helps.includes(newest));
              if (match) {
                showPopup(
                  `Try ${match.name} (${match.minutes} min)`,
                  `Recommended for ${ZONE_LABELS[newest] || "cramps"}: ${match.tip}`
                );
              }
            }
          }}
        />

        {suggestedExercises.length > 0 && (
          <View style={styles.exerciseBox}>
            <View style={styles.followupHeader}>
              <Ionicons name="fitness-outline" size={20} color={colors.primary} />
              <Text style={styles.followupHeading}>Suggested exercises for your cramps</Text>
            </View>
            {suggestedExercises.map((ex) => {
              const matchedZones = ex.helps
                .filter((z) => selectedCramps.includes(z))
                .map((z) => ZONE_LABELS[z])
                .filter(Boolean);
              const isDone = doneExercises.includes(ex.id);
              return (
                <View key={ex.id} style={styles.exSuggestion}>
                  <View style={styles.exTop}>
                    <Text style={styles.exName}>{ex.name}</Text>
                    <Text style={styles.exMin}>{ex.minutes} min</Text>
                  </View>
                  <Text style={styles.exZones}>Helps: {matchedZones.join(", ")}</Text>
                  <Text style={styles.exTip}>{ex.tip}</Text>
                  <Pressable
                    onPress={() => toggleExerciseDone(key, ex.id)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isDone }}
                    style={styles.exCheckRow}
                  >
                    <View style={[styles.checkbox, isDone && styles.checkboxOn]}>
                      {isDone && <Ionicons name="checkmark" size={12} color={colors.white} />}
                    </View>
                    <Text style={[styles.exCheckText, isDone && { color: colors.primary }]}>
                      {isDone ? "Done today" : "Mark as done today"}
                    </Text>
                  </Pressable>
                </View>
              );
            })}
            <Text style={styles.safetyNote}>
              Stop immediately if any stretch feels sharp or increases pain.
            </Text>
          </View>
        )}
      </Card>
    </ScrollView>
  );
}

function Tip({ title, text, urgent = false }) {
  return (
    <View style={[styles.tip, urgent && styles.tipUrgent]}>
      {title && <Text style={styles.tipTitle}>{title}</Text>}
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  popupBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: colors.primary,
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  popupIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 2,
  },
  popupTitle: { color: colors.plum, fontSize: 14, fontWeight: "700" },
  popupText: { color: colors.plum, fontSize: 13, lineHeight: 18, marginTop: 2 },
  popupClose: { padding: 4, marginLeft: 4 },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "700", marginBottom: 4 },
  hint: { color: colors.mutedPlum, fontSize: 12, marginBottom: 8, lineHeight: 17 },
  label: { color: colors.plum, fontSize: 14, fontWeight: "600", marginTop: 12, marginBottom: 6 },
  row: { flexDirection: "row", flexWrap: "wrap" },
  bold: { fontWeight: "700" },
  tip: { backgroundColor: colors.blush, borderRadius: 12, padding: 10, marginTop: 8 },
  tipUrgent: { borderWidth: 1, borderColor: colors.primary, backgroundColor: "#FDEEF2" },
  tipTitle: { color: colors.plum, fontSize: 13, fontWeight: "700", marginBottom: 2 },
  tipText: { color: colors.plum, fontSize: 13, lineHeight: 19 },
  followupCard: {
    backgroundColor: "#FFFDFE",
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.soft,
  },
  followupHeader: { flexDirection: "row", alignItems: "center", marginBottom: 8 },
  followupHeading: { color: colors.plum, fontSize: 14, fontWeight: "700", marginLeft: 6 },
  followupItem: {
    paddingTop: 6,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  followupLabel: { color: colors.primary, fontSize: 13, fontWeight: "700", marginBottom: 2 },
  followupText: { color: colors.plum, fontSize: 12, lineHeight: 18, marginBottom: 2 },
  exerciseBox: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  exSuggestion: {
    backgroundColor: colors.cream,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  exTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  exName: { color: colors.plum, fontSize: 14, fontWeight: "700" },
  exMin: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  exZones: { color: colors.primary, fontSize: 11, fontWeight: "600", marginTop: 2 },
  exTip: { color: colors.plum, fontSize: 12, lineHeight: 18, marginTop: 4 },
  exCheckRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: colors.primary,
    marginRight: 7,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxOn: { backgroundColor: colors.primary },
  exCheckText: { color: colors.plum, fontSize: 12, fontWeight: "600" },
  safetyNote: { color: colors.mutedPlum, fontSize: 11, fontStyle: "italic", marginTop: 2 },
});
