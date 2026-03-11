import type { Medication, ScheduleRule, DoseEvent, ScheduleRow } from "./types";
import {
  loadMedications,
  loadScheduleRules,
  loadDoseEvents,
  saveDoseEvents,
  generateId,
} from "./storage";

const SLOT_TO_TIME: Record<string, string> = {
  MORNING: "07:00",
  BREAKFAST: "08:00",
  LUNCH: "12:30",
  "7 PM": "19:00",
  DINNER: "19:30",
  "BEFORE BED": "21:30",
};

function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function getTimeForSlot(timeSlot: string): string {
  if (SLOT_TO_TIME[timeSlot]) return SLOT_TO_TIME[timeSlot];
  const match = timeSlot.match(/(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)?/i);
  if (match) {
    let h = parseInt(match[1], 10);
    const m = match[2];
    const ampm = (match[3] || "").toUpperCase();
    if (ampm === "PM" && h < 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${m}`;
  }
  const hourMatch = timeSlot.match(/(\d{1,2})\s*PM/i);
  if (hourMatch) {
    let h = parseInt(hourMatch[1], 10);
    if (h < 12) h += 12;
    return `${String(h).padStart(2, "0")}:00`;
  }
  return "08:00";
}

function buildScheduledDateTime(dateStr: string, timeSlot: string): string {
  const time = getTimeForSlot(timeSlot);
  return `${dateStr}T${time}:00.000Z`;
}

function isRuleActiveOnDate(
  rule: ScheduleRule,
  dateStr: string
): boolean {
  if (rule.startDate && dateStr < rule.startDate) return false;
  if (rule.endDate && dateStr > rule.endDate) return false;
  return true;
}

export function getTodaySchedule(date?: Date): ScheduleRow[] {
  const target = date ? new Date(date) : new Date();
  const dateStr = toISODate(target);
  const medications = loadMedications();
  const rules = loadScheduleRules();
  const events = loadDoseEvents();
  const medMap = new Map(medications.map((m) => [m.id, m]));
  const eventsByKey = new Map(
    events
      .filter((e) => e.scheduledDateTime.startsWith(dateStr))
      .map((e) => [`${e.medicationId}-${e.scheduledDateTime}`, e])
  );

  const rows: ScheduleRow[] = [];
  for (const rule of rules) {
    const med = medMap.get(rule.medicationId);
    if (!med || !isRuleActiveOnDate(rule, dateStr)) continue;
    const scheduledDateTime = buildScheduledDateTime(dateStr, rule.timeSlot);
    const eventKey = `${rule.medicationId}-${scheduledDateTime}`;
    const doseEvent = eventsByKey.get(eventKey);
    rows.push({
      medication: med,
      doseDisplay: med.dosage,
      scheduleRuleId: rule.id,
      timeSlot: rule.timeSlot,
      doseEvent,
      scheduledDateTime,
    });
  }
  rows.sort(
    (a, b) =>
      new Date(a.scheduledDateTime).getTime() -
      new Date(b.scheduledDateTime).getTime()
  );
  return rows;
}

export function getScheduleGroupedBySlot(date?: Date): Map<string, ScheduleRow[]> {
  const rows = getTodaySchedule(date);
  const map = new Map<string, ScheduleRow[]>();
  for (const row of rows) {
    const slot = String(row.timeSlot);
    if (!map.has(slot)) map.set(slot, []);
    map.get(slot)!.push(row);
  }
  return map;
}

export function markDoseTaken(
  medicationId: string,
  scheduledDateTime: string
): DoseEvent[] {
  const events = loadDoseEvents();
  const now = new Date().toISOString();
  const existing = events.find(
    (e) =>
      e.medicationId === medicationId &&
      e.scheduledDateTime === scheduledDateTime
  );
  if (existing) {
    existing.status = "taken";
    existing.takenAt = now;
  } else {
    events.push({
      id: generateId(),
      medicationId,
      scheduledDateTime,
      status: "taken",
      takenAt: now,
    });
  }
  saveDoseEvents(events);
  return events;
}

export function markDoseMissed(
  medicationId: string,
  scheduledDateTime: string
): DoseEvent[] {
  const events = loadDoseEvents();
  const existing = events.find(
    (e) =>
      e.medicationId === medicationId &&
      e.scheduledDateTime === scheduledDateTime
  );
  if (existing) {
    existing.status = "missed";
  } else {
    events.push({
      id: generateId(),
      medicationId,
      scheduledDateTime,
      status: "missed",
    });
  }
  saveDoseEvents(events);
  return events;
}

export function getSlotOrder(): string[] {
  const order: string[] = [];
  for (const slot of Object.keys(SLOT_TO_TIME)) {
    order.push(slot);
  }
  return order;
}
