import type {
  Medication,
  ScheduleRule,
  DoseEvent,
  ScheduleMeta,
} from "./types";
import {
  loadMedications,
  loadScheduleRules,
  loadDoseEvents,
  loadScheduleMeta,
  saveMedications,
  saveScheduleRules,
  saveDoseEvents,
  saveScheduleMeta,
} from "./storage";
import { generateId } from "./storage";

export interface ExportPayload {
  version: number;
  exportedAt: string;
  medications: Medication[];
  scheduleRules: ScheduleRule[];
  doseEvents: DoseEvent[];
  scheduleMeta: ScheduleMeta | null;
}

const EXPORT_VERSION = 1;

export function exportData(): ExportPayload {
  return {
    version: EXPORT_VERSION,
    exportedAt: new Date().toISOString(),
    medications: loadMedications(),
    scheduleRules: loadScheduleRules(),
    doseEvents: loadDoseEvents(),
    scheduleMeta: loadScheduleMeta(),
  };
}

export function exportDataAsJSON(): string {
  return JSON.stringify(exportData(), null, 2);
}

function isValidMedication(m: unknown): m is Medication {
  return (
    typeof m === "object" &&
    m !== null &&
    "id" in m &&
    "name" in m &&
    "dosage" in m &&
    typeof (m as Medication).name === "string" &&
    typeof (m as Medication).dosage === "string"
  );
}

function isValidScheduleRule(r: unknown): r is ScheduleRule {
  return (
    typeof r === "object" &&
    r !== null &&
    "id" in r &&
    "medicationId" in r &&
    "timeSlot" in r
  );
}

function isValidDoseEvent(e: unknown): e is DoseEvent {
  return (
    typeof e === "object" &&
    e !== null &&
    "id" in e &&
    "medicationId" in e &&
    "scheduledDateTime" in e &&
    "status" in e
  );
}

function isValidScheduleMeta(m: unknown): m is ScheduleMeta {
  return (
    typeof m === "object" &&
    m !== null &&
    "effectiveFrom" in m &&
    typeof (m as ScheduleMeta).effectiveFrom === "string"
  );
}

export type ImportMode = "replace" | "merge";

export function importData(
  json: string,
  mode: ImportMode = "replace"
): { success: boolean; error?: string } {
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return { success: false, error: "Invalid JSON" };
  }
  if (typeof data !== "object" || data === null) {
    return { success: false, error: "Invalid export format" };
  }
  const payload = data as Record<string, unknown>;
  const medications = Array.isArray(payload.medications)
    ? payload.medications.filter(isValidMedication)
    : [];
  const scheduleRules = Array.isArray(payload.scheduleRules)
    ? payload.scheduleRules.filter(isValidScheduleRule)
    : [];
  const doseEvents = Array.isArray(payload.doseEvents)
    ? payload.doseEvents.filter(isValidDoseEvent)
    : [];
  const scheduleMeta =
    payload.scheduleMeta != null && isValidScheduleMeta(payload.scheduleMeta)
      ? payload.scheduleMeta
      : null;

  if (mode === "replace") {
    const idMap = new Map<string, string>();
    const newMedications = medications.map((m) => {
      const newId = generateId();
      idMap.set(m.id, newId);
      return { ...m, id: newId };
    });
    const newRules = scheduleRules.map((r) => ({
      ...r,
      id: generateId(),
      medicationId: idMap.get(r.medicationId) ?? r.medicationId,
    }));
    const newEvents = doseEvents.map((e) => ({
      ...e,
      id: generateId(),
      medicationId: idMap.get(e.medicationId) ?? e.medicationId,
    }));
    saveMedications(newMedications);
    saveScheduleRules(newRules);
    saveDoseEvents(newEvents);
    if (scheduleMeta) saveScheduleMeta(scheduleMeta);
    return { success: true };
  }

  const existingMeds = loadMedications();
  const existingRules = loadScheduleRules();
  const existingEvents = loadDoseEvents();
  const idMap = new Map<string, string>();
  for (const m of medications) {
    const newId = generateId();
    idMap.set(m.id, newId);
  }
  const newMeds = medications.map((m) => ({
    ...m,
    id: idMap.get(m.id) ?? generateId(),
  }));
  const newRules = scheduleRules.map((r) => ({
    ...r,
    id: generateId(),
    medicationId: idMap.get(r.medicationId) ?? r.medicationId,
  }));
  const newEvents = doseEvents.map((e) => ({
    ...e,
    id: generateId(),
    medicationId: idMap.get(e.medicationId) ?? e.medicationId,
  }));
  saveMedications([...existingMeds, ...newMeds]);
  saveScheduleRules([...existingRules, ...newRules]);
  saveDoseEvents([...existingEvents, ...newEvents]);
  if (scheduleMeta) saveScheduleMeta(scheduleMeta);
  return { success: true };
}

export function encodeShareUrl(): string {
  const payload = exportData();
  const str = JSON.stringify(payload);
  return btoa(encodeURIComponent(str));
}

export function decodeShareUrl(encoded: string): ExportPayload | null {
  try {
    const str = decodeURIComponent(atob(encoded));
    const data = JSON.parse(str) as unknown;
    if (typeof data !== "object" || data === null) return null;
    const p = data as ExportPayload;
    if (!Array.isArray(p.medications) || !Array.isArray(p.scheduleRules)) return null;
    return p;
  } catch {
    return null;
  }
}
