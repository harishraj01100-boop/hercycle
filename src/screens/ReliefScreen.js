import React, { useState } from "react";
import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { useApp } from "../context/AppContext";
import { toKey, startOfDay } from "../lib/dates";
import { Card } from "../components/ui";
import { colors } from "../theme";

const EXERCISES = [
  {
    id: "child",
    name: "Child's pose",
    minutes: 3,
    helps: ["lower-belly", "lower-back"],
    tip: "Kneel, sit back on your heels, and rest your forehead forward. Breathe slowly.",
  },
  {
    id: "cat",
    name: "Cat-cow",
    minutes: 3,
    helps: ["lower-back", "upper-belly"],
    tip: "On hands and knees, arch your back as you breathe in and round it as you breathe out.",
  },
  {
    id: "twist",
    name: "Supine twist",
    minutes: 4,
    helps: ["lower-back", "left-thigh", "right-thigh"],
    tip: "Lie on your back, drop both knees to one side, and hold for a few breaths.",
  },
  {
    id: "walk",
    name: "Slow walk",
    minutes: 10,
    helps: ["upper-belly", "lower-belly", "left-thigh", "right-thigh"],
    tip: "A gentle walk at an easy pace. Stop if anything hurts.",
  },
];

export default function ReliefScreen() {
  const { data } = useApp();
  const todayCramps = data.logs[toKey(startOfDay())]?.cramps || [];
  const [done, setDone] = useState({});

  const isRecommended = (e) => e.helps.some((zone) => todayCramps.includes(zone));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.body}>Gentle moves for cramps. Stop if anything hurts.</Text>
        {todayCramps.length > 0 && (
          <Text style={[styles.body, styles.note]}>
            Moves highlighted below match the areas you logged on your cramp map today.
          </Text>
        )}
      </Card>

      {EXERCISES.map((e) => {
        const recommended = todayCramps.length > 0 && isRecommended(e);
        return (
          <Card key={e.id} style={recommended && styles.recommendedCard}>
            <View style={styles.titleRow}>
              <Text style={styles.name}>{e.name}</Text>
              <Text style={styles.minutes}>{e.minutes} min</Text>
            </View>
            {recommended && <Text style={styles.badge}>Suggested for today</Text>}
            <Text style={styles.body}>{e.tip}</Text>
            <Pressable
              onPress={() => setDone((d) => ({ ...d, [e.id]: !d[e.id] }))}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: Boolean(done[e.id]) }}
              style={styles.doneRow}
            >
              <View style={[styles.box, done[e.id] && styles.boxOn]} />
              <Text style={styles.body}>Done today</Text>
            </Pressable>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  body: { color: colors.plum, fontSize: 14, lineHeight: 20 },
  note: { marginTop: 8, fontWeight: "600" },
  recommendedCard: { borderWidth: 1, borderColor: colors.soft, backgroundColor: "#FFFDFE" },
  titleRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  name: { color: colors.plum, fontSize: 16, fontWeight: "600" },
  minutes: { color: colors.primary, fontSize: 13 },
  badge: { color: colors.primary, fontSize: 12, fontWeight: "600", marginBottom: 4 },
  doneRow: { flexDirection: "row", alignItems: "center", marginTop: 10 },
  box: {
    width: 20, height: 20, borderRadius: 6, borderWidth: 2,
    borderColor: colors.primary, marginRight: 8,
  },
  boxOn: { backgroundColor: colors.primary },
});
