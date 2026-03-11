import type { ScheduleRow } from "./types";
import { loadSettings, saveSettings } from "./storage";

export function isNotificationSupported(): boolean {
  return typeof window !== "undefined" && "Notification" in window;
}

export function getPermission(): NotificationPermission | "unsupported" {
  if (!isNotificationSupported()) return "unsupported";
  return Notification.permission;
}

export async function requestPermission(): Promise<NotificationPermission> {
  if (!isNotificationSupported()) return "denied";
  const perm = await Notification.requestPermission();
  const settings = loadSettings();
  saveSettings({
    ...settings,
    notificationsEnabled: perm === "granted",
    notificationPermission: perm,
  });
  return perm;
}

export function showNotification(title: string, body: string): void {
  if (!isNotificationSupported() || Notification.permission !== "granted") return;
  try {
    new Notification(title, { body });
  } catch {
    // ignore
  }
}

let scheduledTimeouts: ReturnType<typeof setTimeout>[] = [];

export function clearScheduledReminders(): void {
  scheduledTimeouts.forEach((id) => clearTimeout(id));
  scheduledTimeouts = [];
}

export function scheduleDoseReminders(rows: ScheduleRow[]): void {
  clearScheduledReminders();
  if (!isNotificationSupported() || Notification.permission !== "granted") return;

  const now = Date.now();
  const paddingMs = 30 * 1000;

  for (const row of rows) {
    if (row.doseEvent?.status === "taken" || row.doseEvent?.status === "missed") continue;
    const at = new Date(row.scheduledDateTime).getTime();
    if (at <= now + paddingMs) continue;
    const delay = at - now;
    const id = setTimeout(() => {
      showNotification(
        "Meds reminder",
        `${row.medication.name}: ${row.doseDisplay}`
      );
    }, delay);
    scheduledTimeouts.push(id);
  }
}
