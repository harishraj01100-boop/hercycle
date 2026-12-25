import React from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useApp, useCycle } from "../context/AppContext";
import { toKey, startOfDay } from "../lib/dates";
import { FOOD_GUIDES, HEALTH_TIPS, recommendedWaterLiters } from "../lib/health";
import { Card, Chip } from "../components/ui";
import { colors } from "../theme";

const SYMPTOM_FOOD_TIPS = {
  cravings: "Cravings: pair dark chocolate with almonds or fruit with curd for steady energy.",
  headache: "Headache: drink an extra glass of water and choose magnesium-rich bananas or nuts.",
  fatigue: "Fatigue: try iron-rich dal, spinach, or dates paired with vitamin C.",
  cramps: "Cramps: sip warm ginger tea and enjoy magnesium-rich foods like seeds and leafy greens.",
  bloating: "Bloating: stay hydrated, sip fennel/jeera water, and ease off very salty snacks.",
};

const FOOD_ICONS = {
  iron: "leaf-outline",
  "anti-cramp": "nutrition-outline",
  debloat: "water-outline",
  limit: "alert-circle-outline",
};

const TIP_ICONS = {
  sleep: "moon-outline",
  warmth: "flame-outline",
  movement: "walk-outline",
  hygiene: "shield-checkmark-outline",
  hydration: "water-outline",
  doctor: "medkit-outline",
};

export default function WellnessScreen() {
  const { data, setWaterForDay } = useApp();
  const { isTodayPeriod } = useCycle();
  const todayKey = toKey(startOfDay());
  const weightKg = data.profile.weightKg || 58;
  const targetLiters = recommendedWaterLiters(weightKg, isTodayPeriod);
  const currentLiters = data.waterLogs[todayKey] || 0;
  const pct = Math.min(100, Math.round((currentLiters / targetLiters) * 100));
  const glassesTarget = Math.round(targetLiters / 0.25);
  const glassesDrunk = Math.round(currentLiters / 0.25);

  const activeSymptoms = (
    data.logs[todayKey]?.symptoms ||
    data.profile.initialSymptoms ||
    []
  ).filter((s) => s !== "none");

  const addWater = (delta) => setWaterForDay(todayKey, currentLiters + delta);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Water intake tracker & calculator */}
      <Card style={styles.waterCard}>
        <View style={styles.rowHeader}>
          <View style={styles.waterIconWrap}>
            <Ionicons name="water" size={24} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Daily Water Goal</Text>
            <Text style={styles.subText}>
              Recommended for {weightKg} kg{isTodayPeriod ? " (period boost +0.3 L)" : ""}
            </Text>
          </View>
          <View style={styles.targetPill}>
            <Text style={styles.targetPillText}>{targetLiters} L/day</Text>
          </View>
        </View>

        <View style={styles.waterStats}>
          <Text style={styles.waterBig}>
            {currentLiters.toFixed(2)} <Text style={styles.waterUnit}>L</Text>
          </Text>
          <Text style={styles.waterMeta}>
            of {targetLiters} L · {glassesDrunk} / {glassesTarget} glasses (250 ml)
          </Text>
        </View>

        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Text style={styles.pctText}>
          {pct >= 100
            ? "Daily hydration goal reached!"
            : `${pct}% done — ${(targetLiters - currentLiters).toFixed(2)} L left today`}
        </Text>

        <View style={styles.chipRow}>
          <Chip label="+250 ml glass" active onPress={() => addWater(0.25)} />
          <Chip label="+500 ml bottle" onPress={() => addWater(0.5)} />
          <Chip label="−250 ml" onPress={() => addWater(-0.25)} />
          <Chip label="Reset" onPress={() => setWaterForDay(todayKey, 0)} />
        </View>
        <Text style={styles.hint}>
          Calculated at ~35 ml per kg of body weight. Update your weight in the Care tab anytime.
        </Text>
      </Card>

      {/* Personalized symptom food hint */}
      {activeSymptoms.length > 0 && (
        <Card style={styles.symptomNoteCard}>
          <Text style={styles.smallHeading}>Food notes for your symptoms</Text>
          {activeSymptoms.map((id) =>
            SYMPTOM_FOOD_TIPS[id] ? (
              <Text key={id} style={styles.symptomTip}>
                • {SYMPTOM_FOOD_TIPS[id]}
              </Text>
            ) : null
          )}
        </Card>
      )}

      {/* Period Food Guide */}
      <Text style={styles.sectionTitle}>Period Food Guide</Text>
      {FOOD_GUIDES.map((g) => (
        <Card key={g.id}>
          <View style={styles.foodHeader}>
            <View style={styles.foodIconBox}>
              <Ionicons
                name={FOOD_ICONS[g.id] || "restaurant-outline"}
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{g.title}</Text>
              <Text style={styles.tagText}>{g.tag}</Text>
            </View>
          </View>
          <Text style={styles.body}>{g.summary}</Text>
          <View style={styles.listWrap}>
            {g.items.map((item) => (
              <Text key={item} style={styles.bulletItem}>
                • {item}
              </Text>
            ))}
          </View>
        </Card>
      ))}

      {/* Health Tips with illustration banner */}
      <Text style={styles.sectionTitle}>Period Health Tips</Text>
      <Card>
        <View style={styles.tipsBanner}>
          <Image
            source={require("../../assets/images/wellness_tips.jpg")}
            style={styles.tipsImg}
            resizeMode="cover"
            accessibilityLabel="Period health tips illustration"
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Gentle daily habits</Text>
            <Text style={styles.body}>
              Small comforts add up — warmth, steady water, nutritious meals, and rest.
            </Text>
          </View>
        </View>

        {HEALTH_TIPS.map((tip, idx) => (
          <View
            key={tip.id}
            style={[styles.tipRow, idx === HEALTH_TIPS.length - 1 && { borderBottomWidth: 0 }]}
          >
            <View style={styles.tipIcon}>
              <Ionicons
                name={TIP_ICONS[tip.id] || "heart-outline"}
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipTitle}>{tip.title}</Text>
              <Text style={styles.tipDetail}>{tip.detail}</Text>
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  waterCard: {
    borderWidth: 1.5,
    borderColor: colors.soft,
    backgroundColor: "#FFFDFE",
  },
  rowHeader: { flexDirection: "row", alignItems: "center" },
  waterIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  targetPill: {
    backgroundColor: colors.primary,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  targetPillText: { color: colors.white, fontSize: 12, fontWeight: "700" },
  cardTitle: { color: colors.plum, fontSize: 16, fontWeight: "700" },
  subText: { color: colors.mutedPlum, fontSize: 12, marginTop: 2 },
  waterStats: { alignItems: "center", marginVertical: 14 },
  waterBig: { fontSize: 40, fontWeight: "700", color: colors.plum },
  waterUnit: { fontSize: 20, fontWeight: "600", color: colors.mutedPlum },
  waterMeta: { fontSize: 13, color: colors.mutedPlum, marginTop: 2 },
  progressTrack: {
    height: 10,
    borderRadius: 99,
    backgroundColor: colors.blush,
    overflow: "hidden",
  },
  progressFill: { height: "100%", borderRadius: 99, backgroundColor: colors.primary },
  pctText: {
    fontSize: 12,
    color: colors.plum,
    fontWeight: "600",
    marginTop: 6,
    marginBottom: 10,
    textAlign: "center",
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  hint: { fontSize: 11, color: colors.mutedPlum, marginTop: 6, lineHeight: 16 },
  symptomNoteCard: { backgroundColor: colors.blush },
  smallHeading: { color: colors.plum, fontSize: 14, fontWeight: "700", marginBottom: 4 },
  symptomTip: { color: colors.plum, fontSize: 13, lineHeight: 19, marginTop: 2 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.plum,
    marginTop: 8,
    marginBottom: 10,
  },
  foodHeader: { flexDirection: "row", alignItems: "center", marginBottom: 6 },
  foodIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  tagText: { color: colors.primary, fontSize: 12, fontWeight: "600" },
  body: { color: colors.plum, fontSize: 13, lineHeight: 19 },
  listWrap: { marginTop: 8 },
  bulletItem: { color: colors.plum, fontSize: 13, lineHeight: 20, marginBottom: 2 },
  tipsBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.blush,
  },
  tipsImg: {
    width: 78,
    height: 78,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: colors.blush,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.blush,
  },
  tipIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.blush,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    marginTop: 2,
  },
  tipTitle: { color: colors.plum, fontSize: 14, fontWeight: "700" },
  tipDetail: { color: colors.mutedPlum, fontSize: 13, lineHeight: 18, marginTop: 2 },
});
