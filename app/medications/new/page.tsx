"use client";

import { useRouter } from "next/navigation";
import { PageLayout } from "@/app/components/PageLayout";
import { MedicationForm, type MedicationFormValues } from "@/app/components/MedicationForm";
import {
  loadMedications,
  saveMedications,
  loadScheduleRules,
  saveScheduleRules,
  generateId,
} from "@/app/lib/storage";

export default function NewMedicationPage() {
  const router = useRouter();

  const handleSubmit = (values: MedicationFormValues) => {
    const id = generateId();
    const medications = loadMedications();
    const newMed = {
      id,
      name: values.name.trim(),
      dosage: values.dosage.trim() || "1 Tablet",
      instructions: values.instructions.trim() || undefined,
      notes: values.notes.trim() || undefined,
      specialStatus: values.specialStatus.trim() || undefined,
    };
    saveMedications([...medications, newMed]);

    const rules = loadScheduleRules();
    const newRules = values.timeSlots.map((timeSlot) => ({
      id: generateId(),
      medicationId: id,
      timeSlot,
    }));
    saveScheduleRules([...rules, ...newRules]);

    router.push("/medications");
  };

  return (
    <PageLayout title="Add medication">
      <div className="rounded-xl border border-tracker-brown/20 bg-white p-6">
        <MedicationForm
          onSubmit={handleSubmit}
          onCancel={() => router.push("/medications")}
        />
      </div>
    </PageLayout>
  );
}
