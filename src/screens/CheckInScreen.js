import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { useApp } from "../context/AppContext";
import { toKey, startOfDay, fmtShort } from "../lib/dates";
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
  const { data, updateDay } = useApp();
  const key = toKey(startOfDay());
  const log = data.logs[key] || {};
  const stress = log.stress || 3;

  const setStress = (n) => updateDay(key, { stress: Math.min(5, Math.max(1, n)) });
  const cravingTip = log.craving && log.craving !== "None" ? TIPS[log.craving.toLowerCase()] : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.heading}>Today, {fmtShort(startOfDay())}</Text>

        <Text style={styles.label}>Mood</Text>
        <View style={styles.row}>
          {MOODS.map((m) => (
            <Chip key={m} label={m} active={log.mood === m} onPress={() => updateDay(key, { mood: m })} />
          ))}
        </View>

        <Text style={styles.label}>Cravings</Text>
        <View style={styles.row}>
          {CRAVINGS.map((c) => (
            <Chip key={c} label={c} active={log.craving === c} onPress={() => updateDay(key, { craving: c })} />
          ))}
        </View>
        {cravingTip && <Tip text={cravingTip} />}

        <Text style={styles.label}>Stress: {stress} / 5</Text>
        <View style={styles.row}>
          <Chip label="−" accessibilityLabel="Decrease stress" onPress={() => setStress(stress - 1)} />
          <Chip label="+" accessibilityLabel="Increase stress" onPress={() => setStress(stress + 1)} />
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
  heading: { color: colors.plum, fontSize: 16, fontWeight: "600", marginBottom: 8 },
  label: { color: colors.plum, fontSize: 14, fontWeight: "600", marginTop: 10, marginBottom: 6 },
  row: { flexDirection: "row", flexWrap: "wrap" },
  tip: { backgroundColor: colors.blush, borderRadius: 10, padding: 10, marginTop: 8 },
  tipText: { color: colors.plum, fontSize: 14, lineHeight: 20 },
});
