"use client";

import { useEffect, useState } from "react";
import { PageLayout } from "@/app/components/PageLayout";
import { HistoryTable } from "@/app/components/HistoryTable";
import { loadDoseEvents } from "@/app/lib/storage";
import { loadMedications } from "@/app/lib/storage";
import type { DoseEvent, Medication } from "@/app/lib/types";

export default function HistoryPage() {
  const [events, setEvents] = useState<DoseEvent[]>([]);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setEvents(loadDoseEvents());
    setMedications(loadMedications());
  }, [mounted]);

  if (!mounted) {
    return (
      <PageLayout title="History">
        <p className="text-tracker-brown">Loading…</p>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="History">
      <HistoryTable events={events} medications={medications} />
    </PageLayout>
  );
}
