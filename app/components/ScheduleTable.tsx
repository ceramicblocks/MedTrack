"use client";

import { useCallback, useEffect, useState } from "react";
import { getScheduleGroupedBySlot, getSlotOrder } from "@/app/lib/scheduling";
import {
  loadScheduleMeta,
  loadMedications,
  loadScheduleRules,
} from "@/app/lib/storage";
import {
  scheduleDoseReminders,
  clearScheduledReminders,
} from "@/app/lib/notifications";
import type { ScheduleRow } from "@/app/lib/types";
import { ScheduleSection } from "./ScheduleSection";
import { ScheduleFooter } from "./ScheduleFooter";
import { NotificationToggle } from "./NotificationToggle";

export function ScheduleTable() {
  const [grouped, setGrouped] = useState<Map<string, ScheduleRow[]>>(
    new Map()
  );
  const [meta, setMeta] = useState(loadScheduleMeta());
  const [mounted, setMounted] = useState(false);

  const refresh = useCallback(() => {
    const medications = loadMedications();
    const rules = loadScheduleRules();
    if (!medications.length || !rules.length) {
      setGrouped(new Map());
      setMeta(loadScheduleMeta());
      return;
    }
    setGrouped(getScheduleGroupedBySlot());
    setMeta(loadScheduleMeta());
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) refresh();
  }, [mounted, refresh]);

  useEffect(() => {
    if (!mounted) return;
    const flatRows: ScheduleRow[] = [];
    grouped.forEach((rows) => flatRows.push(...rows));
    scheduleDoseReminders(flatRows);
    return () => clearScheduledReminders();
  }, [mounted, grouped]);

  if (!mounted) {
    return (
      <div className="rounded-lg bg-tracker-bg p-8 text-center text-tracker-brown">
        Loading schedule…
      </div>
    );
  }

  const slotOrder = getSlotOrder();
  const slots = Array.from(grouped.keys()).sort((a, b) => {
    const ai = slotOrder.indexOf(a);
    const bi = slotOrder.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return a.localeCompare(b);
  });

  return (
    <div className="space-y-4">
      <NotificationToggle />
      <div className="overflow-hidden rounded-lg bg-tracker-bg shadow-sm ring-1 ring-tracker-brown/10">
        <div className="grid grid-cols-2 border-b border-tracker-brown/20 bg-tracker-brown/5 px-4 py-3 font-bold text-tracker-brown">
          <div>MEDICINE</div>
          <div className="text-right">DOSE</div>
        </div>
      </div>
      {slots.length === 0 ? (
        <p className="rounded-lg bg-tracker-bg p-6 text-center text-tracker-brown">
          No medications scheduled. Add medications and assign them to time
          slots.
        </p>
      ) : (
        slots.map((slot) => (
          <ScheduleSection
            key={slot}
            timeSlot={slot}
            rows={grouped.get(slot) ?? []}
            onUpdate={refresh}
          />
        ))
      )}
      <ScheduleFooter meta={meta} />
    </div>
  );
}
