export const TIME_SLOTS = [
  "MORNING",
  "BREAKFAST",
  "LUNCH",
  "7 PM",
  "DINNER",
  "BEFORE BED",
] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number] | string;

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  instructions?: string;
  notes?: string;
  specialStatus?: string;
}

export interface ScheduleRule {
  id: string;
  medicationId: string;
  timeSlot: TimeSlot;
  startDate?: string;
  endDate?: string;
}

export type DoseStatus = "pending" | "taken" | "missed";

export interface DoseEvent {
  id: string;
  medicationId: string;
  scheduledDateTime: string;
  status: DoseStatus;
  takenAt?: string;
}

export interface ScheduleMeta {
  effectiveFrom: string;
  notes?: string;
}

export interface UserSettings {
  timeZone?: string;
  notificationsEnabled?: boolean;
  notificationPermission?: NotificationPermission;
}

export interface ScheduleRow {
  medication: Medication;
  doseDisplay: string;
  scheduleRuleId: string;
  timeSlot: TimeSlot;
  doseEvent?: DoseEvent;
  scheduledDateTime: string;
}
