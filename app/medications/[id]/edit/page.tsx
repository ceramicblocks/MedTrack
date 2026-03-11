"use client";

import { useRouter, useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageLayout } from "@/app/components/PageLayout";
import { MedicationForm, type MedicationFormValues } from "@/app/components/MedicationForm";
import {
  loadMedications,
  saveMedications,
  loadScheduleRules,
  saveScheduleRules,
  generateId,
} from "@/app/lib/storage";
import type { Medication } from "@/app/lib/types";

export default function EditMedicationPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;
  const [med, setMed] = useState<Medication | null>(null);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !id) return;
    const medications = loadMedications();
    const medication = medications.find((m) => m.id === id) ?? null;
    setMed(medication);
    const rules = loadScheduleRules();
    setTimeSlots(
      rules.filter((r) => r.medicationId === id).map((r) => String(r.timeSlot))
    );
  }, [mounted, id]);

  const handleSubmit = (values: MedicationFormValues) => {
    if (!med) return;
    const medications = loadMedications();
    const updated = medications.map((m) =>
      m.id === id
        ? {
            ...m,
            name: values.name.trim(),
            dosage: values.dosage.trim() || "1 Tablet",
            instructions: values.instructions.trim() || undefined,
            notes: values.notes.trim() || undefined,
            specialStatus: values.specialStatus.trim() || undefined,
          }
        : m
    );
    saveMedications(updated);

    const rules = loadScheduleRules();
    const otherRules = rules.filter((r) => r.medicationId !== id);
    const newRules = values.timeSlots.map((timeSlot) => ({
      id: generateId(),
      medicationId: id,
      timeSlot,
    }));
    saveScheduleRules([...otherRules, ...newRules]);

    router.push("/medications");
  };

  if (!mounted) {
    return (
      <PageLayout title="Edit medication">
        <p className="text-tracker-brown">Loading…</p>
      </PageLayout>
    );
  }

  if (!med) {
    return (
      <PageLayout title="Edit medication">
        <p className="text-tracker-brown">Medication not found.</p>
        <button
          type="button"
          onClick={() => router.push("/medications")}
          className="mt-4 text-tracker-orange hover:underline"
        >
          Back to medications
        </button>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Edit medication">
      <div className="rounded-xl border border-tracker-brown/20 bg-white p-6">
        <MedicationForm
          initial={{
            ...med,
            timeSlots: timeSlots.length ? timeSlots : undefined,
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push("/medications")}
        />
      </div>
    </PageLayout>
  );
}
