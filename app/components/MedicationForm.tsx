"use client";

import { useState } from "react";
import type { Medication } from "@/app/lib/types";
import { TIME_SLOTS } from "@/app/lib/types";

export interface MedicationFormValues {
  name: string;
  dosage: string;
  timeSlots: string[];
  instructions: string;
  notes: string;
  specialStatus: string;
}

interface MedicationFormProps {
  initial?: Partial<Medication> & { timeSlots?: string[] };
  onSubmit: (values: MedicationFormValues) => void;
  onCancel: () => void;
}

const defaultValues: MedicationFormValues = {
  name: "",
  dosage: "1 Tablet",
  timeSlots: [],
  instructions: "",
  notes: "",
  specialStatus: "",
};

export function MedicationForm({
  initial,
  onSubmit,
  onCancel,
}: MedicationFormProps) {
  const [values, setValues] = useState<MedicationFormValues>({
    name: initial?.name ?? defaultValues.name,
    dosage: initial?.dosage ?? defaultValues.dosage,
    timeSlots: initial?.timeSlots ?? defaultValues.timeSlots,
    instructions: initial?.instructions ?? defaultValues.instructions,
    notes: initial?.notes ?? defaultValues.notes,
    specialStatus: initial?.specialStatus ?? defaultValues.specialStatus,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.name.trim()) return;
    if (values.timeSlots.length === 0) {
      alert("Select at least one time slot.");
      return;
    }
    onSubmit(values);
  };

  const toggleSlot = (slot: string) => {
    setValues((prev) => ({
      ...prev,
      timeSlots: prev.timeSlots.includes(slot)
        ? prev.timeSlots.filter((s) => s !== slot)
        : [...prev.timeSlots, slot],
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="name"
          className="mb-1 block text-sm font-medium text-tracker-brown"
        >
          Medication name *
        </label>
        <input
          id="name"
          type="text"
          value={values.name}
          onChange={(e) => setValues((p) => ({ ...p, name: e.target.value }))}
          className="w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
          required
        />
      </div>
      <div>
        <label
          htmlFor="dosage"
          className="mb-1 block text-sm font-medium text-tracker-brown"
        >
          Dose *
        </label>
        <input
          id="dosage"
          type="text"
          value={values.dosage}
          onChange={(e) => setValues((p) => ({ ...p, dosage: e.target.value }))}
          className="w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
          placeholder="e.g. 1 Tablet"
        />
      </div>
      <div>
        <span className="mb-2 block text-sm font-medium text-tracker-brown">
          Time slots *
        </span>
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => (
            <label
              key={slot}
              className="flex cursor-pointer items-center gap-1 rounded-lg border border-tracker-brown/20 bg-white px-3 py-2 has-[:checked]:border-tracker-orange has-[:checked]:bg-tracker-orange/10"
            >
              <input
                type="checkbox"
                checked={values.timeSlots.includes(slot)}
                onChange={() => toggleSlot(slot)}
                className="rounded border-tracker-brown/30 text-tracker-orange focus:ring-tracker-orange"
              />
              <span className="text-sm text-tracker-brown">{slot}</span>
            </label>
          ))}
        </div>
      </div>
      <div>
        <label
          htmlFor="instructions"
          className="mb-1 block text-sm font-medium text-tracker-brown"
        >
          Instructions
        </label>
        <input
          id="instructions"
          type="text"
          value={values.instructions}
          onChange={(e) =>
            setValues((p) => ({ ...p, instructions: e.target.value }))
          }
          className="w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
        />
      </div>
      <div>
        <label
          htmlFor="specialStatus"
          className="mb-1 block text-sm font-medium text-tracker-brown"
        >
          Special status (e.g. Under Review)
        </label>
        <input
          id="specialStatus"
          type="text"
          value={values.specialStatus}
          onChange={(e) =>
            setValues((p) => ({ ...p, specialStatus: e.target.value }))
          }
          className="w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
          placeholder="Leave blank or e.g. Under Review"
        />
      </div>
      <div>
        <label
          htmlFor="notes"
          className="mb-1 block text-sm font-medium text-tracker-brown"
        >
          Notes
        </label>
        <textarea
          id="notes"
          value={values.notes}
          onChange={(e) => setValues((p) => ({ ...p, notes: e.target.value }))}
          rows={2}
          className="w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="rounded-lg bg-tracker-orange px-4 py-2 font-medium text-white hover:bg-tracker-orange/90"
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-tracker-brown/30 bg-white px-4 py-2 font-medium text-tracker-brown hover:bg-tracker-brown/5"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
