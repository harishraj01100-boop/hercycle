import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";
import { colors } from "../theme";
import { Button, Card, Chip } from "../components/ui";
import MonthCalendar from "../components/MonthCalendar";
import { ONBOARDING_SYMPTOMS, PERIOD_DURATIONS } from "../lib/health";
import { addDays, diffDays, fmtShort, startOfDay } from "../lib/dates";
import { PERIOD_DAYS } from "../lib/cycle";

const TOTAL_STEPS = 4;

const STEP_IMAGES = {
  welcome: require("../../assets/images/welcome.jpg"),
  myself: require("../../assets/images/mode_myself.jpg"),
  partner: require("../../assets/images/mode_partner.jpg"),
  calendar: require("../../assets/images/onboard_calendar.jpg"),
};

const SYMPTOM_IMAGES = {
  cravings: require("../../assets/images/sym_cravings.jpg"),
  headache: require("../../assets/images/sym_headache.jpg"),
  fatigue: require("../../assets/images/sym_fatigue.jpg"),
  cramps: require("../../assets/images/sym_cramps.jpg"),
  bloating: require("../../assets/images/sym_bloating.jpg"),
  none: require("../../assets/images/sym_none.jpg"),
};

export default function OnboardingScreen() {
  const { data, completeOnboarding } = useApp();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(data.profile.name || "");
  const [mode, setMode] = useState(data.profile.mode || "self");
  const [month, setMonth] = useState(startOfDay());
  const [selectedDate, setSelectedDate] = useState(startOfDay());
  const [cycleLength, setCycleLength] = useState(data.cycleLength || 28);
  const [periodDuration, setPeriodDuration] = useState(data.periodDuration || PERIOD_DAYS);
  const [symptoms, setSymptoms] = useState(data.profile.initialSymptoms || []);

  const isPartner = mode === "partner";
  const isIrregular = cycleLength === "irregular";
  const previewLength = cycleLength === "auto" || isIrregular ? 28 : cycleLength;
  const nextPeriodPreview = selectedDate ? addDays(selectedDate, previewLength) : null;
  const alarmPreview = nextPeriodPreview
    ? addDays(isIrregular ? addDays(selectedDate, 25) : nextPeriodPreview, -2)
    : null;

  const toggleSymptom = (id) => {
    if (id === "none") {
      setSymptoms((prev) => (prev.includes("none") ? [] : ["none"]));
      return;
    }
    setSymptoms((prev) => {
      const withoutNone = prev.filter((x) => x !== "none");
      return withoutNone.includes(id)
        ? withoutNone.filter((x) => x !== id)
        : [...withoutNone, id];
    });
  };

  const getCalendarDayType = (d) => {
    if (!selectedDate) return null;
    const diff = diffDays(selectedDate, d);
    if (diff === 0) return "period";
    if (diff > 0 && diff < periodDuration) return "preview";
    return null;
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      return;
    }
    completeOnboarding({
      name: name.trim(),
      mode,
      lastPeriodDate: selectedDate,
      symptoms,
      cycleLength,
      periodDuration,
    });
  };

  const canContinue = () => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return mode === "self" || mode === "partner";
    if (step === 3) return Boolean(selectedDate);
    return symptoms.length > 0;
  };

  const progressPct = (step / TOTAL_STEPS) * 100;

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Top bar */}
        <View style={styles.topBar}>
          <Pressable
            onPress={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={[styles.backBtn, step === 1 && { opacity: 0 }]}
          >
            <Ionicons name="chevron-back" size={22} color={colors.plum} />
          </Pressable>

          <View style={styles.progressWrap}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
            </View>
            <Text style={styles.stepLabel}>
              Step {step} of {TOTAL_STEPS}
            </Text>
          </View>

          <View style={styles.brandBadge}>
            <Image
              source={require("../../assets/logo-mark.png")}
              style={styles.miniLogo}
              resizeMode="contain"
            />
          </View>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <View style={styles.stepBody}>
              <View style={styles.heroImgWrap}>
                <Image
                  source={STEP_IMAGES.welcome}
                  style={styles.heroImg}
                  resizeMode="cover"
                  accessibilityLabel="Welcome illustration"
                />
              </View>
              <Text style={styles.title}>Welcome to Her Cycle</Text>
              <Text style={styles.subtitle}>
                Let's personalize your space in 4 quick steps. First, what's your name?
              </Text>

              <Card style={styles.inputCard}>
                <Text style={styles.fieldLabel}>Your name</Text>
                <TextInput
                  value={name}
                  onChangeText={setName}
                  placeholder="Enter your name"
                  placeholderTextColor={colors.mutedPlum}
                  style={styles.textInput}
                  autoCapitalize="words"
                  returnKeyType="next"
                  onSubmitEditing={() => {
                    if (canContinue()) handleNext();
                  }}
                />
              </Card>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepBody}>
              <Text style={styles.title}>
                Hi{name.trim() ? `, ${name.trim()}` : ""}! Who are you tracking for?
              </Text>
              <Text style={styles.subtitle}>
                Will you use the app for yourself or to follow your partner's cycle?
              </Text>

              <Pressable
                onPress={() => setMode("self")}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === "self" }}
                style={[styles.modeCard, mode === "self" && styles.modeCardActive]}
              >
                <Image
                  source={STEP_IMAGES.myself}
                  style={styles.modeImg}
                  resizeMode="cover"
                  accessibilityLabel="For myself illustration"
                />
                <View style={styles.modeTextWrap}>
                  <Text style={styles.modeTitle}>For myself</Text>
                  <Text style={styles.modeDesc}>
                    Track my period, symptoms, water intake, food & relief tips.
                  </Text>
                </View>
                <Ionicons
                  name={mode === "self" ? "checkmark-circle" : "ellipse-outline"}
                  size={24}
                  color={mode === "self" ? colors.primary : colors.soft}
                />
              </Pressable>

              <Pressable
                onPress={() => setMode("partner")}
                accessibilityRole="button"
                accessibilityState={{ selected: mode === "partner" }}
                style={[styles.modeCard, mode === "partner" && styles.modeCardActive]}
              >
                <Image
                  source={STEP_IMAGES.partner}
                  style={styles.modeImg}
                  resizeMode="cover"
                  accessibilityLabel="Follow partner's cycle illustration"
                />
                <View style={styles.modeTextWrap}>
                  <Text style={styles.modeTitle}>Follow my partner's cycle</Text>
                  <Text style={styles.modeDesc}>
                    Get 2-day alerts and helpful care tips to support her thoughtfully.
                  </Text>
                </View>
                <Ionicons
                  name={mode === "partner" ? "checkmark-circle" : "ellipse-outline"}
                  size={24}
                  color={mode === "partner" ? colors.primary : colors.soft}
                />
              </Pressable>
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepBody}>
              <View style={styles.bannerRow}>
                <Image
                  source={STEP_IMAGES.calendar}
                  style={styles.bannerImg}
                  resizeMode="cover"
                  accessibilityLabel="Calendar illustration"
                />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.title, { textAlign: "left", fontSize: 22, marginTop: 0 }]}>
                    {isPartner ? "Partner's last period date" : "Select your last period date"}
                  </Text>
                  <Text style={[styles.subtitle, { textAlign: "left", marginBottom: 0 }]}>
                    Tap the day it started so we can count down & set your 2-day alarm.
                  </Text>
                </View>
              </View>

              <Card style={{ marginTop: 12 }}>
                <MonthCalendar
                  month={month}
                  onChangeMonth={setMonth}
                  selected={selectedDate}
                  onSelectDate={(d) => setSelectedDate(d)}
                  getDayType={getCalendarDayType}
                  showLegend={false}
                  disableFuture
                />

                {selectedDate && (
                  <View style={styles.dateSummary}>
                    <Text style={styles.dateSummaryText}>
                      Selected start: <Text style={styles.bold}>{fmtShort(selectedDate)}</Text>
                    </Text>
                    <Text style={styles.dateSummarySub}>
                      Next period around <Text style={styles.bold}>{fmtShort(nextPeriodPreview)}</Text>{" "}
                      · 2-day alarm on <Text style={styles.bold}>{fmtShort(alarmPreview)}</Text>
                    </Text>
                  </View>
                )}
              </Card>

              <Card>
                <Text style={styles.fieldLabel}>Typical cycle type & length</Text>
                <View style={styles.chipRow}>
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
                      active={cycleLength === opt}
                      onPress={() => setCycleLength(opt)}
                    />
                  ))}
                </View>

                <Text style={[styles.fieldLabel, { marginTop: 12 }]}>
                  How many days does the period usually last?
                </Text>
                <View style={styles.chipRow}>
                  {PERIOD_DURATIONS.map((d) => (
                    <Chip
                      key={d}
                      label={`${d} days`}
                      active={periodDuration === d}
                      onPress={() => setPeriodDuration(d)}
                    />
                  ))}
                </View>
                <Text style={styles.dateSummarySub}>
                  Most periods last 4–5 days. Irregular cycles use a flexible date window instead of
                  one fixed date.
                </Text>
              </Card>
            </View>
          )}

          {step === 4 && (
            <View style={styles.stepBody}>
              <Text style={styles.title}>
                {isPartner
                  ? "Does your partner get any of these symptoms?"
                  : "Do you have any of these period symptoms?"}
              </Text>
              <Text style={styles.subtitle}>
                Select all that apply so we can tailor food, exercise & care tips.
              </Text>

              <View style={styles.symptomGrid}>
                {ONBOARDING_SYMPTOMS.map((s) => {
                  const active = symptoms.includes(s.id);
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => toggleSymptom(s.id)}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: active }}
                      style={[styles.symptomCard, active && styles.symptomCardActive]}
                    >
                      <View style={styles.symptomImgWrap}>
                        <Image
                          source={SYMPTOM_IMAGES[s.id]}
                          style={styles.symptomImg}
                          resizeMode="cover"
                          accessibilityLabel={s.label}
                        />
                        {active && (
                          <View style={styles.checkBadge}>
                            <Ionicons name="checkmark" size={14} color={colors.white} />
                          </View>
                        )}
                      </View>
                      <Text style={styles.symptomLabel}>{s.label}</Text>
                      <Text style={styles.symptomSub}>{s.subtitle}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <Button
            label={step === TOTAL_STEPS ? "Finish & go to Home" : "Continue"}
            disabled={!canContinue()}
            onPress={handleNext}
            style={styles.ctaButton}
          />
          {step === 1 && !name.trim() && (
            <Text style={styles.footerHint}>Please enter a name to continue.</Text>
          )}
          {step === 4 && symptoms.length === 0 && (
            <Text style={styles.footerHint}>Choose at least one option or "None of these".</Text>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.cream },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  progressWrap: { flex: 1, marginHorizontal: 12, alignItems: "center" },
  progressTrack: {
    width: "100%",
    height: 8,
    borderRadius: 99,
    backgroundColor: colors.blush,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 99,
    backgroundColor: colors.primary,
  },
  stepLabel: {
    fontSize: 12,
    color: colors.mutedPlum,
    marginTop: 5,
    fontWeight: "600",
  },
  brandBadge: { width: 36, height: 36, alignItems: "center", justifyContent: "center" },
  miniLogo: { width: 28, height: 28, borderRadius: 6 },
  scroll: { flex: 1 },
  content: { padding: 16, paddingBottom: 28 },
  stepBody: { width: "100%" },
  heroImgWrap: {
    width: 210,
    height: 210,
    borderRadius: 105,
    overflow: "hidden",
    alignSelf: "center",
    backgroundColor: colors.blush,
    marginVertical: 10,
    borderWidth: 4,
    borderColor: colors.white,
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 2,
  },
  heroImg: { width: "100%", height: "100%" },
  title: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontSize: 25,
    color: colors.plum,
    textAlign: "center",
    marginTop: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.mutedPlum,
    textAlign: "center",
    lineHeight: 20,
    marginTop: 6,
    marginBottom: 16,
  },
  inputCard: { padding: 18, marginTop: 4 },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.plum,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1.5,
    borderColor: colors.soft,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.plum,
    backgroundColor: colors.cream,
  },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 1,
  },
  modeCardActive: {
    borderColor: colors.primary,
    backgroundColor: "#FFFDFE",
  },
  modeImg: {
    width: 78,
    height: 78,
    borderRadius: 14,
    backgroundColor: colors.blush,
    marginRight: 14,
  },
  modeTextWrap: { flex: 1, marginRight: 8 },
  modeTitle: { fontSize: 16, fontWeight: "700", color: colors.plum },
  modeDesc: { fontSize: 13, color: colors.mutedPlum, marginTop: 3, lineHeight: 18 },
  bannerRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 12,
  },
  bannerImg: {
    width: 72,
    height: 72,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: colors.blush,
  },
  dateSummary: {
    backgroundColor: colors.blush,
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
  },
  dateSummaryText: { fontSize: 13, color: colors.plum },
  dateSummarySub: { fontSize: 12, color: colors.plum, marginTop: 4, lineHeight: 17 },
  bold: { fontWeight: "700" },
  chipRow: { flexDirection: "row", flexWrap: "wrap" },
  symptomGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  symptomCard: {
    width: "48%",
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 10,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    shadowColor: colors.plum,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  symptomCardActive: {
    borderColor: colors.primary,
    backgroundColor: "#FFFDFE",
  },
  symptomImgWrap: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: colors.cream,
    marginBottom: 8,
    position: "relative",
  },
  symptomImg: { width: "100%", height: "100%" },
  checkBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  symptomLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.plum,
    textAlign: "center",
  },
  symptomSub: {
    fontSize: 11,
    color: colors.mutedPlum,
    textAlign: "center",
    marginTop: 2,
    lineHeight: 15,
  },
  footer: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: Platform.OS === "ios" ? 12 : 16,
    backgroundColor: colors.cream,
    borderTopWidth: 1,
    borderTopColor: colors.blush,
  },
  ctaButton: { marginTop: 0, paddingVertical: 14 },
  footerHint: {
    textAlign: "center",
    fontSize: 12,
    color: colors.mutedPlum,
    marginTop: 6,
  },
});
