"use client";

import type { ScheduleRow } from "@/app/lib/types";
import { markDoseTaken, markDoseMissed } from "@/app/lib/scheduling";

interface ScheduleSectionProps {
  timeSlot: string;
  rows: ScheduleRow[];
  onUpdate: () => void;
}

export function ScheduleSection({
  timeSlot,
  rows,
  onUpdate,
}: ScheduleSectionProps) {
  const handleMarkTaken = (medicationId: string, scheduledDateTime: string) => {
    markDoseTaken(medicationId, scheduledDateTime);
    onUpdate();
  };

  const handleMarkMissed = (medicationId: string, scheduledDateTime: string) => {
    markDoseMissed(medicationId, scheduledDateTime);
    onUpdate();
  };

  return (
    <section className="mb-4">
      <h2 className="mb-2 text-center text-lg font-bold text-tracker-orange">
        {timeSlot}
      </h2>
      <div className="overflow-hidden rounded-lg bg-tracker-bg shadow-sm ring-1 ring-tracker-brown/10">
        {rows.map((row) => {
          const isSpecial = Boolean(row.medication.specialStatus);
          const status = row.doseEvent?.status;
          const isTaken = status === "taken";
          const isMissed = status === "missed";
          const isPending = !status || status === "pending";

          return (
            <div
              key={`${row.medication.id}-${row.scheduledDateTime}`}
              className="flex items-center justify-between border-b border-tracker-brown/10 px-4 py-3 last:border-b-0"
            >
              <div className="flex-1">
                <span
                  className={
                    isSpecial ? "font-medium text-tracker-red" : "text-tracker-brown"
                  }
                >
                  {row.medication.name}
                </span>
              </div>
              <div className="flex flex-1 items-center justify-end gap-2">
                <span
                  className={
                    isSpecial ? "text-tracker-red" : "text-tracker-brown"
                  }
                >
                  {row.doseDisplay}
                </span>
                {isPending && (
                  <span className="flex gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        handleMarkTaken(row.medication.id, row.scheduledDateTime)
                      }
                      className="rounded bg-emerald-600 px-2 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                    >
                      Taken
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleMarkMissed(row.medication.id, row.scheduledDateTime)
                      }
                      className="rounded bg-tracker-brown/80 px-2 py-1 text-xs font-medium text-white hover:bg-tracker-brown"
                    >
                      Missed
                    </button>
                  </span>
                )}
                {isTaken && (
                  <span className="text-xs font-medium text-emerald-600">
                    Taken
                  </span>
                )}
                {isMissed && (
                  <span className="text-xs font-medium text-tracker-red">
                    Missed
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
