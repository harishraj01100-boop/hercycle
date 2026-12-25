import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { addDays } from "./dates";

const CHANNEL = "hercycle";
const TAG_CYCLE = "cycle";
const TAG_DAILY = "daily";
const TAG_TIMER = "timer";

const isWeb = Platform.OS === "web";

// Show alerts even when the app is open (native only)
if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

// Asks for permission if needed. Returns true if notifications are allowed.
export async function ensurePermission() {
  if (isWeb) return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Hercycle reminders",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.status === "granted") return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.status === "granted";
}

async function cancelByTag(tag) {
  if (isWeb) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.tag === tag)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier))
  );
}

export async function cancelReminders() {
  if (isWeb) return;
  await cancelByTag(TAG_CYCLE);
  await cancelByTag(TAG_DAILY);
}

const atHour = (day, hour) =>
  new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0);

// Replaces all cycle and daily reminders with fresh ones.
export async function scheduleCycleReminders({
  nextPeriod,
  nextOvulation,
  cycleOn,
  dailyOn,
  mode = "self",
}) {
  if (isWeb) return;
  await cancelReminders();
  const now = new Date();
  const isPartner = mode === "partner";

  const once = (tag, date, title, body) => {
    if (date <= now) return undefined;
    return Notifications.scheduleNotificationAsync({
      content: { title, body, data: { tag } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date,
        channelId: CHANNEL,
      },
    });
  };

  const jobs = [];

  if (cycleOn) {
    if (nextPeriod) {
      jobs.push(
        once(
          TAG_CYCLE,
          atHour(addDays(nextPeriod, -2), 9),
          isPartner ? "Partner's period in 2 days" : "Period alarm: 2 days left",
          isPartner
            ? "Your partner's period may start in about 2 days. Check in with care, tea, or comfort snacks."
            : "Your period may start in about 2 days. Keep a heat pad, water bottle, and snacks handy."
        )
      );
    }
    if (nextOvulation) {
      jobs.push(
        once(
          TAG_CYCLE,
          atHour(nextOvulation, 9),
          isPartner ? "Partner's estimated ovulation" : "Estimated ovulation today",
          "Predictions are estimates, not contraception."
        )
      );
    }
  }

  if (dailyOn) {
    jobs.push(
      Notifications.scheduleNotificationAsync({
        content: {
          title: "Daily check-in",
          body: isPartner
            ? "Check in on how your partner is feeling today."
            : "How are you feeling today? Log your mood, water, and symptoms.",
          data: { tag: TAG_DAILY },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DAILY,
          hour: 20,
          minute: 0,
          channelId: CHANNEL,
        },
      })
    );
  }

  await Promise.all(jobs.filter(Boolean));
}

// Schedules the heat-pad alert. Returns the notification id, or null.
export async function scheduleTimerEnd(seconds) {
  if (isWeb || seconds < 1) return null;
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Heat pad time is up",
      body: "Take a break and check your skin.",
      data: { tag: TAG_TIMER },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: false,
      channelId: CHANNEL,
    },
  });
}

export async function cancelTimerEnd(id) {
  if (isWeb || !id) return;
  await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}
