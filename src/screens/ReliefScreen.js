import React from "react";
import { View, Text, Image, Pressable, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { toKey, startOfDay } from "../lib/dates";
import { PERIOD_EXERCISES } from "../lib/health";
import { Card } from "../components/ui";
import { colors } from "../theme";

const EX_IMAGES = {
  child: require("../../assets/images/ex_child.jpg"),
};

const EX_ICONS = {
  cat: "body-outline",
  twist: "refresh-outline",
  walk: "walk-outline",
};

export default function ReliefScreen() {
  const { data, toggleExerciseDone } = useApp();
  const todayKey = toKey(startOfDay());
  const todayLog = data.logs[todayKey] || {};
  const todayCramps = todayLog.cramps || [];
  const todaySymptoms = todayLog.symptoms || [];
  const doneList = data.doneExercises[todayKey] || [];

  const isRecommended = (e) => {
    if (e.helps.some((zone) => todayCramps.includes(zone))) return true;
    if (todaySymptoms.includes("cramps") && (e.id === "child" || e.id === "cat")) return true;
    if (todaySymptoms.includes("bloating") && (e.id === "twist" || e.id === "walk")) return true;
    if (todaySymptoms.includes("fatigue") && e.id === "walk") return true;
    return false;
  };

  const completedCount = doneList.length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={styles.introCard}>
        <View style={styles.introRow}>
          <View style={styles.introIconWrap}>
            <Ionicons name="fitness-outline" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>Period Exercises</Text>
            <Text style={styles.body}>
              Gentle moves to ease cramps, bloating, and back tension. Stop if anything hurts.
            </Text>
          </View>
        </View>
        <View style={styles.progressBarWrap}>
          <View style={styles.progressTrack}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(100, (completedCount / PERIOD_EXERCISES.length) * 100)}%` },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {completedCount} of {PERIOD_EXERCISES.length} completed today
          </Text>
        </View>
      </Card>

      {PERIOD_EXERCISES.map((e) => {
        const recommended = isRecommended(e);
        const isDone = doneList.includes(e.id);
        const img = EX_IMAGES[e.id];
        return (
          <Card key={e.id} style={recommended && styles.recommendedCard}>
            <View style={styles.exRow}>
              {img ? (
                <Image
                  source={img}
                  style={styles.exImg}
                  resizeMode="cover"
                  accessibilityLabel={e.name}
                />
              ) : (
                <View style={styles.exIconBox}>
                  <Ionicons
                    name={EX_ICONS[e.id] || "sparkles-outline"}
                    size={32}
                    color={colors.primary}
                  />
                </View>
              )}

              <View style={{ flex: 1 }}>
                <View style={styles.titleRow}>
                  <Text style={styles.name}>{e.name}</Text>
                  <Text style={styles.minutes}>{e.minutes} min</Text>
                </View>
                {recommended && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>Suggested for today</Text>
                  </View>
                )}
                <Text style={styles.body}>{e.tip}</Text>
                <Text style={styles.benefit}>{e.benefits}</Text>
              </View>
            </View>

            <Pressable
              onPress={() => toggleExerciseDone(todayKey, e.id)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isDone }}
              style={styles.doneRow}
            >
              <View style={[styles.box, isDone && styles.boxOn]}>
                {isDone && <Ionicons name="checkmark" size={14} color={colors.white} />}
              </View>
              <Text style={[styles.doneText, isDone && styles.doneTextActive]}>
                {isDone ? "Completed today" : "Mark as done today"}
              </Text>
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
  introCard: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.blush },
  introRow: { flexDirection: "row", alignItems: "center" },
  introIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  title: { color: colors.plum, fontSize: 17, fontWeight: "700", marginBottom: 2 },
  body: { color: colors.plum, fontSize: 13, lineHeight: 19 },
  benefit: { color: colors.mutedPlum, fontSize: 12, marginTop: 4, lineHeight: 17 },
  progressBarWrap: { marginTop: 12 },
  progressTrack: {
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.blush,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 99, backgroundColor: colors.primary },
  progressText: { color: colors.mutedPlum, fontSize: 12, marginTop: 5, fontWeight: "600" },
  recommendedCard: { borderWidth: 1.5, borderColor: colors.soft, backgroundColor: "#FFFDFE" },
  exRow: { flexDirection: "row", alignItems: "flex-start" },
  exImg: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: colors.blush,
    marginRight: 12,
  },
  exIconBox: {
    width: 84,
    height: 84,
    borderRadius: 14,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  name: { color: colors.plum, fontSize: 16, fontWeight: "700", flex: 1 },
  minutes: { color: colors.primary, fontSize: 12, fontWeight: "700" },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.blush,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 5,
  },
  badgeText: { color: colors.primary, fontSize: 11, fontWeight: "700" },
  doneRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.primary,
    marginRight: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  boxOn: { backgroundColor: colors.primary },
  doneText: { color: colors.plum, fontSize: 13, fontWeight: "600" },
  doneTextActive: { color: colors.primary },
});
