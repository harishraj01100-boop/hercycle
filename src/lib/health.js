// Helpers for BMI, healthy height/weight range, water intake, and curated wellness content.

export const PERIOD_DURATIONS = [3, 4, 5, 6, 7];

export function cmToFeetInches(cm) {
  const totalInches = cm / 2.54;
  let feet = Math.floor(totalInches / 12);
  let inches = Math.round(totalInches - feet * 12);
  if (inches === 12) {
    feet += 1;
    inches = 0;
  }
  return { feet, inches };
}

export function feetInchesToCm(feet, inches) {
  return Math.round((feet * 12 + inches) * 2.54);
}

// Healthy BMI range is 18.5 - 24.9 kg/m^2
export function analyzeBodyMetrics(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h < 80 || h > 250 || w < 20 || w > 250) {
    return null;
  }
  const meters = h / 100;
  const bmi = w / (meters * meters);
  const minHealthyKg = 18.5 * meters * meters;
  const maxHealthyKg = 24.9 * meters * meters;
  const idealKg = 21.7 * meters * meters;

  let category = "Healthy weight";
  let tone = "good";
  let advice = "Your weight sits comfortably in the healthy range for your height.";

  if (bmi < 18.5) {
    category = "Underweight";
    tone = "caution";
    advice = `Aiming around ${minHealthyKg.toFixed(1)}–${maxHealthyKg.toFixed(1)} kg supports steady energy and regular cycles.`;
  } else if (bmi >= 25 && bmi < 30) {
    category = "Slightly above range";
    tone = "caution";
    advice = `A healthy range for your height is ${minHealthyKg.toFixed(1)}–${maxHealthyKg.toFixed(1)} kg. Gentle walks and balanced meals help.`;
  } else if (bmi >= 30) {
    category = "Above healthy range";
    tone = "warn";
    advice = `Healthy range for your height is ${minHealthyKg.toFixed(1)}–${maxHealthyKg.toFixed(1)} kg. Consider consulting a doctor for tailored support.`;
  }

  const diffToIdeal = w - idealKg;
  return {
    bmi: Number(bmi.toFixed(1)),
    category,
    tone,
    advice,
    minHealthyKg: Number(minHealthyKg.toFixed(1)),
    maxHealthyKg: Number(maxHealthyKg.toFixed(1)),
    idealKg: Number(idealKg.toFixed(1)),
    diffToIdeal: Number(diffToIdeal.toFixed(1)),
  };
}

// General hydration rule: ~35 ml per kg body weight (clamped to a safe 1.5L - 4.0L range)
export function recommendedWaterLiters(weightKg, isPeriodDay = false) {
  const w = Number(weightKg);
  const base = w && w >= 25 && w <= 200 ? w * 0.035 : 2.2;
  const adjusted = isPeriodDay ? base + 0.3 : base;
  return Number(Math.min(4.0, Math.max(1.5, adjusted)).toFixed(1));
}

export const ONBOARDING_SYMPTOMS = [
  { id: "cravings", label: "Cravings", subtitle: "Sweet, salty, spicy, or chocolate" },
  { id: "headache", label: "Headache", subtitle: "Tension or hormone headaches" },
  { id: "fatigue", label: "Fatigue", subtitle: "Low energy or feeling sleepy" },
  { id: "cramps", label: "Abdominal cramps", subtitle: "Lower belly aches or tightness" },
  { id: "bloating", label: "Bloating", subtitle: "Fullness or water retention" },
  { id: "none", label: "None of these", subtitle: "I feel mostly comfortable" },
];

export const MOOD_OPTIONS = ["Happy", "Calm", "Mood swings", "Sad", "Irritable"];

export const CRAVING_OPTIONS = ["Sweet", "Salty", "Spicy", "Chocolate", "None"];

export const MOOD_TIPS = {
  happy: {
    title: "Feeling happy today",
    text: "Love that! Enjoy the boost — stay hydrated and keep up balanced meals to ride the steady energy.",
  },
  calm: {
    title: "Calm & balanced",
    text: "Great headspace. A gentle walk or light stretch can keep your body feeling relaxed all day.",
  },
  "mood swings": {
    title: "Mood swings are very normal",
    text: "Hormone shifts around your cycle can swing feelings fast. Try slow breathing (4s in, 6s out), regular snacks to steady blood sugar, and go easy on yourself today.",
  },
  sad: {
    title: "Be gentle with yourself today",
    text: "Hormonal dips can make everything feel heavier. Try warm tea, sunlight for 10 minutes, cozy rest, or talking with someone you trust.",
  },
  irritable: {
    title: "Feeling irritable?",
    text: "Step away for a quiet 5-minute pause, sip cool water, and cut back on extra caffeine. A short stretch helps release built-up tension.",
  },
};

export const CRAVING_TIPS = {
  sweet: "For a sweet craving, try fruit with curd/yoghurt or a few dates with nuts.",
  salty: "For a salty craving, try roasted chickpeas (chana) or a small handful of lightly salted nuts.",
  spicy: "For a spicy craving, try warm pepper-ginger soup or lightly spiced roasted makhana. Avoid heavy oily chilli food if you have cramps or loose motion.",
  chocolate: "For chocolate, a square of dark chocolate (70%+) with almonds helps satisfy it and adds magnesium.",
};

export const LOOSE_MOTION_TIPS = {
  no: null,
  mild: {
    title: "Mild loose motion — focus on hydration",
    text: "Sip ORS, tender coconut water, or plain water often. Eat light, soothing foods like banana, curd rice, khichdi, or toast, and skip spicy, oily, or very milky/caffeinated items today.",
  },
  yes: {
    title: "Loose motion care — rehydrate & rest",
    text: "Drink small, frequent sips of ORS or electrolyte water to replace lost fluids (+0.5 L extra today). Stick to bland foods (banana, steamed rice, curd, clear dal water). Avoid spicy, fried, or raw street foods. See a doctor if it comes with fever, dizziness, severe pain, or lasts more than 2 days.",
  },
};

// Shared follow-up wellness tips shown right inside Check-in AND Wellness
export const SYMPTOM_FOLLOWUPS = {
  cravings: {
    label: "Cravings",
    food: "Pair cravings with protein or fiber — dates + almonds, dark chocolate + nuts, or fruit with curd for steady energy.",
    tip: "Eat small meals every 3–4 hours so blood sugar dips don't trigger sudden urges.",
  },
  headache: {
    label: "Headache",
    food: "Drink an extra glass of water right away and choose magnesium-rich foods like bananas, spinach, or a handful of almonds.",
    tip: "Rest your eyes from bright screens for 10 minutes and place a cool cloth on your forehead.",
  },
  fatigue: {
    label: "Fatigue",
    food: "Pick iron-rich foods (dal, spinach, dates, eggs) paired with vitamin C like lemon water or amla to boost energy.",
    tip: "Aim for 7–9 hours of sleep, take a short 20-min rest, and try a slow 10-minute walk for gentle circulation.",
  },
  cramps: {
    label: "Abdominal cramps",
    food: "Sip warm ginger or chamomile tea and add omega-3 / magnesium foods (flaxseeds, walnuts, banana, leafy greens).",
    tip: "Use a low-heat pad over a thin cloth for 15–20 minutes and try Child's pose or Cat-cow stretches.",
  },
  bloating: {
    label: "Bloating",
    food: "Sip warm jeera or fennel (saunf) water, eat hydrating cucumber/watermelon, and ease off very salty packaged snacks.",
    tip: "Steady water intake actually flushes excess water retention — a gentle supine twist also eases trapped gas.",
  },
  none: {
    label: "Feeling good",
    food: "Keep up balanced meals with fruits, whole grains, and steady water today.",
    tip: "Great day for normal gentle movement and keeping your daily hydration habit going.",
  },
};

export const FOOD_GUIDES = [
  {
    id: "iron",
    title: "Iron-rich foods",
    tag: "Restore energy",
    summary: "Helps replenish iron lost during your period and eases fatigue.",
    items: [
      "Spinach, methi, and dark leafy greens",
      "Lentils (dal), chickpeas, and rajma",
      "Dates, raisins, and roasted sesame seeds",
      "Eggs, lean meat, or tofu paired with vitamin C (lemon/amla)",
    ],
  },
  {
    id: "anti-cramp",
    title: "Cramp-soothing foods",
    tag: "Ease pain",
    summary: "Magnesium and omega-3s help relax uterine muscles naturally.",
    items: [
      "Bananas and avocados (potassium & magnesium)",
      "Walnuts, flaxseeds, and chia seeds",
      "Warm ginger, turmeric, or chamomile tea",
      "A small square of dark chocolate (70%+)",
    ],
  },
  {
    id: "debloat",
    title: "Hydrating & anti-bloat",
    tag: "Light & fresh",
    summary: "Supports digestion and flushes out excess water retention.",
    items: [
      "Cucumber, watermelon, and coconut water",
      "Curd / yogurt with probiotics",
      "Oats and whole grains for steady blood sugar",
      "Warm jeera or fennel (saunf) water after meals",
    ],
  },
  {
    id: "limit",
    title: "Foods to go easy on",
    tag: "Reduce discomfort",
    summary: "Cutting back slightly during period days can lessen cramps, loose motion, and bloating.",
    items: [
      "Very salty snacks and packaged foods (cause bloating)",
      "Excess spicy, greasy, or deep-fried meals (can worsen cramps or loose motion)",
      "Excess caffeine and energy drinks (can worsen cramps & mood swings)",
      "Refined sugary drinks (energy crashes & mood swings)",
    ],
  },
];

export const HEALTH_TIPS = [
  {
    id: "sleep",
    title: "Prioritize 7–9 hours of sleep",
    detail: "Good rest steadies mood hormones and lowers cramp sensitivity. A warm shower before bed helps you wind down.",
  },
  {
    id: "warmth",
    title: "Keep your lower belly warm",
    detail: "Use a low-heat pad over a thin cloth for 15–20 minutes or sip warm herbal tea to relax cramped muscles.",
  },
  {
    id: "movement",
    title: "Gentle movement beats bed rest",
    detail: "A 10-minute slow walk or light yoga boosts blood flow and releases endorphins that ease pain naturally.",
  },
  {
    id: "hygiene",
    title: "Change protection every 4–6 hours",
    detail: "Whether using pads, cups, or tampons, regular changes keep you fresh and help prevent irritation or infection.",
  },
  {
    id: "hydration",
    title: "Sip warm water steadily",
    detail: "Consistent hydration actually reduces period bloating, prevents headaches, and supports healthy digestion.",
  },
  {
    id: "doctor",
    title: "Know when to check with a doctor",
    detail: "Seek care for severe pain stopping daily tasks, soaking a pad hourly, fever, dizziness, or cycles under 21 or over 35 days consistently.",
  },
];

export const PERIOD_EXERCISES = [
  {
    id: "child",
    name: "Child's pose",
    minutes: 3,
    helps: ["lower-belly", "lower-back"],
    tip: "Kneel, sit back on your heels, and rest your forehead forward. Breathe slowly into your lower back.",
    benefits: "Relieves lower back tension and calms cramps.",
  },
  {
    id: "cat",
    name: "Cat-cow stretch",
    minutes: 3,
    helps: ["lower-back", "upper-belly"],
    tip: "On hands and knees, arch your back as you breathe in and round it gently as you breathe out.",
    benefits: "Improves circulation and loosens a stiff spine.",
  },
  {
    id: "twist",
    name: "Supine twist",
    minutes: 4,
    helps: ["lower-back", "left-thigh", "right-thigh"],
    tip: "Lie on your back, drop both knees to one side, and hold for a few slow breaths before switching.",
    benefits: "Eases bloating, hip tightness, and lower back ache.",
  },
  {
    id: "walk",
    name: "Slow walk",
    minutes: 10,
    helps: ["upper-belly", "lower-belly", "left-thigh", "right-thigh"],
    tip: "Take a gentle walk at an easy pace outdoors or indoors. Stop right away if anything hurts.",
    benefits: "Releases endorphins to boost mood and relieve fatigue.",
  },
];
