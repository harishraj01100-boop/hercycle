import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useApp, useCycle } from "../context/AppContext";
import { toKey, startOfDay, fmtShort } from "../lib/dates";
import { ONBOARDING_SYMPTOMS, recommendedWaterLiters } from "../lib/health";
import { Card, Chip } from "../components/ui";
import CrampMap from "../components/CrampMap";
import { colors } from "../theme";

const MOODS = ["Happy", "Calm", "Sad", "Irritable"];
const CRAVINGS = ["Sweet", "Salty", "Chocolate", "None"];

const TIPS = {
  stress: "High stress. Try four slow breaths in and six out, or a short walk.",
  sweet: "For a sweet craving, try fruit with yoghurt or a few dates.",
  salty: "For a salty craving, try roasted chickpeas or a small handful of nuts.",
  chocolate: "For chocolate, a square of dark chocolate with some nuts can satisfy it.",
};

export default function CheckInScreen() {
  const { data, updateDay, setWaterForDay } = useApp();
  const { isTodayPeriod } = useCycle();
  const key = toKey(startOfDay());
  const log = data.logs[key] || {};
  const stress = log.stress || 3;
  const symptoms = log.symptoms || [];
  const targetWater = recommendedWaterLiters(data.profile.weightKg || 58, isTodayPeriod);
  const currentWater = data.waterLogs[key] || 0;

  const setStress = (n) => updateDay(key, { stress: Math.min(5, Math.max(1, n)) });
  const cravingTip =
    log.craving && log.craving !== "None" ? TIPS[log.craving.toLowerCase()] : null;

  const toggleSymptom = (id) => {
    if (id === "none") {
      updateDay(key, { symptoms: symptoms.includes("none") ? [] : ["none"] });
      return;
    }
    const withoutNone = symptoms.filter((x) => x !== "none");
    const next = withoutNone.includes(id)
      ? withoutNone.filter((x) => x !== id)
      : [...withoutNone, id];
    updateDay(key, { symptoms: next });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.heading}>Today, {fmtShort(startOfDay())}</Text>

        <Text style={styles.label}>Mood</Text>
        <View style={styles.row}>
          {MOODS.map((m) => (
            <Chip
              key={m}
              label={m}
              active={log.mood === m}
              onPress={() => updateDay(key, { mood: m })}
            />
          ))}
        </View>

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

        <Text style={styles.label}>Cravings</Text>
        <View style={styles.row}>
          {CRAVINGS.map((c) => (
            <Chip
              key={c}
              label={c}
              active={log.craving === c}
              onPress={() => updateDay(key, { craving: c })}
            />
          ))}
        </View>
        {cravingTip && <Tip text={cravingTip} />}

        <Text style={styles.label}>
          Water today: {currentWater.toFixed(2)} / {targetWater} L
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
        {stress >= 4 && <Tip text={TIPS.stress} />}
      </Card>

      <Card>
        <Text style={styles.label}>Where do you feel cramps?</Text>
        <CrampMap
          selected={log.cramps || []}
          onChange={(cramps) => updateDay(key, { cramps })}
        />
      </Card>
    </ScrollView>
  );
}

function Tip({ text }) {
  return (
    <View style={styles.tip}>
      <Text style={styles.tipText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "700", marginBottom: 4 },
  label: { color: colors.plum, fontSize: 14, fontWeight: "600", marginTop: 12, marginBottom: 6 },
  row: { flexDirection: "row", flexWrap: "wrap" },
  tip: { backgroundColor: colors.blush, borderRadius: 10, padding: 10, marginTop: 8 },
  tipText: { color: colors.plum, fontSize: 14, lineHeight: 20 },
});
