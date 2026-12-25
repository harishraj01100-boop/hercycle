import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { colors } from "../theme";

// Zones with coordinates are tappable on the figure.
// Zones without coordinates (lower back) are available as chips only.
export const ZONES = [
  { id: "upper-belly", label: "Upper belly", top: 92, left: 55, width: 90, height: 40 },
  { id: "lower-belly", label: "Lower belly", top: 132, left: 55, width: 90, height: 50 },
  { id: "lower-back", label: "Lower back" },
  { id: "left-thigh", label: "Left thigh", top: 190, left: 55, width: 42, height: 80 },
  { id: "right-thigh", label: "Right thigh", top: 190, left: 103, width: 42, height: 80 },
];

export default function CrampMap({ selected, onChange }) {
  const toggle = (id) =>
    onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  return (
    <View>
      <View style={styles.figure}>
        <View style={styles.head} />
        <View style={styles.torso} />
        <View style={[styles.leg, { left: 55 }]} />
        <View style={[styles.leg, { left: 103 }]} />
        {ZONES.filter((z) => z.top !== undefined).map((z) => {
          const on = selected.includes(z.id);
          return (
            <Pressable
              key={z.id}
              onPress={() => toggle(z.id)}
              accessibilityRole="button"
              accessibilityLabel={z.label}
              accessibilityState={{ selected: on }}
              style={[
                styles.zone,
                { top: z.top, left: z.left, width: z.width, height: z.height },
                on && styles.zoneOn,
              ]}
            />
          );
        })}
      </View>

      <View style={styles.chips}>
        {ZONES.map((z) => {
          const on = selected.includes(z.id);
          return (
            <Pressable
              key={z.id}
              onPress={() => toggle(z.id)}
              accessibilityRole="button"
              accessibilityLabel={z.label}
              accessibilityState={{ selected: on }}
              style={[styles.chip, on && styles.chipOn]}
            >
              <Text style={[styles.chipText, on && { color: colors.white }]}>{z.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  figure: { height: 290, width: 200, alignSelf: "center", position: "relative" },
  head: {
    position: "absolute", top: 10, left: 80, width: 40, height: 40,
    borderRadius: 20, backgroundColor: colors.blush,
  },
  torso: {
    position: "absolute", top: 58, left: 50, width: 100, height: 130,
    borderRadius: 24, backgroundColor: colors.blush,
  },
  leg: {
    position: "absolute", top: 190, width: 42, height: 100,
    borderRadius: 14, backgroundColor: colors.blush,
  },
  zone: { position: "absolute", borderRadius: 12, backgroundColor: "rgba(217,108,138,0.2)" },
  zoneOn: { backgroundColor: "rgba(217,108,138,0.75)" },
  chips: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", marginTop: 8 },
  chip: {
    borderWidth: 1, borderColor: colors.primary, borderRadius: 999,
    paddingVertical: 6, paddingHorizontal: 12, margin: 4, backgroundColor: colors.white,
  },
  chipOn: { backgroundColor: colors.primary },
  chipText: { color: colors.plum, fontSize: 13 },
});
