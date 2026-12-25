import React, { useEffect, useRef, useState } from "react";
import { View, Text, ScrollView, StyleSheet, Vibration, AppState, Platform } from "react-native";
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import { Card, Button } from "../components/ui";
import { colors } from "../theme";
import { ensurePermission, scheduleTimerEnd, cancelTimerEnd } from "../lib/notifications";

const DURATION = 20 * 60;

export default function CareScreen() {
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

  // Accurate countdown synced to wall clock
  useEffect(() => {
    if (!running) return;
    const id = setInterval(syncFromClock, 1000);
    return () => clearInterval(id);
  }, [running]);

  // Re-sync immediately when returning from the background
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active" && running) {
        syncFromClock();
      }
    });
    return () => sub.remove();
  }, [running]);

  // Keep the screen awake while the timer runs
  useEffect(() => {
    if (!running) return;
    activateKeepAwakeAsync("heatpad").catch(() => {});
    return () => {
      deactivateKeepAwake("heatpad").catch(() => {});
    };
  }, [running]);

  // Remove any pending alert if the screen unmounts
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

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <Text style={styles.heading}>Heat pad timer</Text>
        <Text style={styles.time}>{mm}:{ss}</Text>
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
          <Text key={t} style={styles.body}>• {t}</Text>
        ))}
        <View style={styles.warning}>
          <Text style={styles.warningText}>
            See a doctor if pain is severe, lasts a long time, or comes with heavy bleeding, fever, or dizziness.
          </Text>
        </View>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { padding: 16, paddingBottom: 40 },
  heading: { color: colors.plum, fontSize: 16, fontWeight: "600", marginBottom: 8 },
  time: {
    color: colors.plum, fontSize: 48, textAlign: "center", marginVertical: 12,
    fontVariant: ["tabular-nums"],
  },
  hint: { color: colors.plum, opacity: 0.7, fontSize: 12, marginTop: 10, lineHeight: 17 },
  body: { color: colors.plum, fontSize: 14, lineHeight: 22 },
  warning: { backgroundColor: colors.blush, borderRadius: 10, padding: 10, marginTop: 10 },
  warningText: { color: colors.plum, fontSize: 13, lineHeight: 19 },
});
