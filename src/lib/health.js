// Helpers for BMI, healthy height/weight range, water intake, and curated wellness content.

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
  { id: "cravings", label: "Cravings", subtitle: "Sweet, salty, or chocolate urges" },
  { id: "headache", label: "Headache", subtitle: "Tension or hormone headaches" },
  { id: "fatigue", label: "Fatigue", subtitle: "Low energy or feeling sleepy" },
  { id: "cramps", label: "Abdominal cramps", subtitle: "Lower belly aches or tightness" },
  { id: "bloating", label: "Bloating", subtitle: "Fullness or water retention" },
  { id: "none", label: "None of these", subtitle: "I feel mostly comfortable" },
];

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
    summary: "Cutting back slightly during period days can lessen cramps and bloating.",
    items: [
      "Very salty snacks and packaged foods (cause bloating)",
      "Excess caffeine and energy drinks (can worsen cramps)",
      "Refined sugary drinks (energy crashes & mood swings)",
      "Very greasy or deep-fried meals",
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
