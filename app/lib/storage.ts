import type {
  Medication,
  ScheduleRule,
  DoseEvent,
  ScheduleMeta,
  UserSettings,
} from "./types";

const STORAGE_VERSION = 1;
const KEY_PREFIX = "meds-tracker-v";

function key(name: string) {
  return `${KEY_PREFIX}${STORAGE_VERSION}-${name}`;
}

export function loadMedications(): Medication[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key("medications"));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMedications(medications: Medication[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key("medications"), JSON.stringify(medications));
}

export function loadScheduleRules(): ScheduleRule[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key("schedule-rules"));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScheduleRules(rules: ScheduleRule[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key("schedule-rules"), JSON.stringify(rules));
}

export function loadDoseEvents(): DoseEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key("dose-events"));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDoseEvents(events: DoseEvent[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key("dose-events"), JSON.stringify(events));
}

export function loadScheduleMeta(): ScheduleMeta | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(key("schedule-meta"));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ScheduleMeta;
    return parsed && typeof parsed.effectiveFrom === "string" ? parsed : null;
  } catch {
    return null;
  }
}

export function saveScheduleMeta(meta: ScheduleMeta): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key("schedule-meta"), JSON.stringify(meta));
}

export function loadSettings(): UserSettings {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(key("settings"));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UserSettings;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveSettings(settings: UserSettings): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(key("settings"), JSON.stringify(settings));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}
