"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { PageLayout } from "@/app/components/PageLayout";
import {
  loadMedications,
  loadScheduleRules,
  loadScheduleMeta,
  saveScheduleMeta,
} from "@/app/lib/storage";
import type { Medication, ScheduleMeta } from "@/app/lib/types";

export default function MedicationsPage() {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [meta, setMeta] = useState<ScheduleMeta | null>(null);
  const [editingMeta, setEditingMeta] = useState(false);
  const [metaForm, setMetaForm] = useState({ effectiveFrom: "", notes: "" });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setMedications(loadMedications());
    const m = loadScheduleMeta();
    setMeta(m);
    setMetaForm({
      effectiveFrom: m?.effectiveFrom ?? new Date().toISOString().slice(0, 10),
      notes: m?.notes ?? "",
    });
  }, [mounted]);

  const rules = mounted ? loadScheduleRules() : [];
  const medIdsWithSlots = new Set(rules.map((r) => r.medicationId));

  const handleDelete = (id: string) => {
    if (!confirm("Remove this medication and its schedule?")) return;
    const next = medications.filter((m) => m.id !== id);
    setMedications(next);
    const { saveMedications, saveScheduleRules } = require("@/app/lib/storage");
    saveMedications(next);
    saveScheduleRules(rules.filter((r) => r.medicationId !== id));
  };

  const handleSaveMeta = () => {
    if (!metaForm.effectiveFrom.trim()) return;
    const newMeta: ScheduleMeta = {
      effectiveFrom: metaForm.effectiveFrom,
      notes: metaForm.notes.trim() || undefined,
    };
    saveScheduleMeta(newMeta);
    setMeta(newMeta);
    setEditingMeta(false);
  };

  if (!mounted) {
    return (
      <PageLayout title="Medications">
        <p className="text-tracker-brown">Loading…</p>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Medications">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/medications/new"
          className="rounded-lg bg-tracker-orange px-4 py-2 font-medium text-white hover:bg-tracker-orange/90"
        >
          Add medication
        </Link>
      </div>

      {meta && !editingMeta && (
        <div className="mb-6 rounded-xl bg-tracker-bg p-4 ring-1 ring-tracker-brown/10">
          <p className="text-sm text-tracker-brown">
            <strong>Effective from:</strong>{" "}
            {new Date(meta.effectiveFrom).toLocaleDateString("en-US")}
            {meta.notes ? ` · ${meta.notes}` : ""}
          </p>
          <button
            type="button"
            onClick={() => setEditingMeta(true)}
            className="mt-2 text-sm font-medium text-tracker-orange hover:underline"
          >
            Edit schedule info
          </button>
        </div>
      )}

      {editingMeta && (
        <div className="mb-6 rounded-xl border border-tracker-brown/20 bg-white p-4">
          <h2 className="mb-3 font-semibold text-tracker-brown">
            Schedule info
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-tracker-brown">
                Effective from
              </label>
              <input
                type="date"
                value={metaForm.effectiveFrom}
                onChange={(e) =>
                  setMetaForm((p) => ({ ...p, effectiveFrom: e.target.value }))
                }
                className="mt-1 w-full rounded border border-tracker-brown/30 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm text-tracker-brown">Notes</label>
              <input
                type="text"
                value={metaForm.notes}
                onChange={(e) =>
                  setMetaForm((p) => ({ ...p, notes: e.target.value }))
                }
                placeholder="e.g. Adjust insulin according to blood sugar levels"
                className="mt-1 w-full rounded border border-tracker-brown/30 px-3 py-2"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSaveMeta}
                className="rounded bg-tracker-orange px-3 py-1 text-white"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingMeta(false);
                  setMetaForm({
                    effectiveFrom:
                      meta?.effectiveFrom ??
                      new Date().toISOString().slice(0, 10),
                    notes: meta?.notes ?? "",
                  });
                }}
                className="rounded border border-tracker-brown/30 px-3 py-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {!meta && !editingMeta && (
        <div className="mb-6">
          <button
            type="button"
            onClick={() => setEditingMeta(true)}
            className="text-tracker-orange hover:underline"
          >
            Set effective-from date and notes
          </button>
        </div>
      )}

      <ul className="space-y-3">
        {medications.length === 0 ? (
          <li className="rounded-lg bg-tracker-bg p-6 text-center text-tracker-brown">
            No medications yet. Add one to get started.
          </li>
        ) : (
          medications.map((med) => {
            const slots = rules
              .filter((r) => r.medicationId === med.id)
              .map((r) => r.timeSlot)
              .join(", ");
            return (
              <li
                key={med.id}
                className="flex items-center justify-between rounded-lg bg-tracker-bg p-4 ring-1 ring-tracker-brown/10"
              >
                <div>
                  <p
                    className={
                      med.specialStatus
                        ? "font-medium text-tracker-red"
                        : "font-medium text-tracker-brown"
                    }
                  >
                    {med.name}
                  </p>
                  <p className="text-sm text-tracker-brown">
                    {med.dosage}
                    {slots ? ` · ${slots}` : ""}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/medications/${med.id}/edit`}
                    className="rounded bg-tracker-brown/10 px-3 py-1 text-sm font-medium text-tracker-brown hover:bg-tracker-brown/20"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(med.id)}
                    className="rounded bg-red-100 px-3 py-1 text-sm font-medium text-red-700 hover:bg-red-200"
                  >
                    Remove
                  </button>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </PageLayout>
  );
}
