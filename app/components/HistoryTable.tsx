"use client";

import { useMemo, useState } from "react";
import type { DoseEvent, Medication, DoseStatus } from "@/app/lib/types";
import { loadMedications } from "@/app/lib/storage";

interface HistoryTableProps {
  events: DoseEvent[];
  medications: Medication[];
}

export function HistoryTable({ events, medications }: HistoryTableProps) {
  const [statusFilter, setStatusFilter] = useState<DoseStatus | "">("");
  const [medFilter, setMedFilter] = useState<string>("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const medMap = useMemo(
    () => new Map(medications.map((m) => [m.id, m])),
    [medications]
  );

  const filtered = useMemo(() => {
    let list = [...events].sort(
      (a, b) =>
        new Date(b.scheduledDateTime).getTime() -
        new Date(a.scheduledDateTime).getTime()
    );
    if (statusFilter) {
      list = list.filter((e) => e.status === statusFilter);
    }
    if (medFilter) {
      list = list.filter((e) => e.medicationId === medFilter);
    }
    if (dateFrom) {
      const from = dateFrom + "T00:00:00.000Z";
      list = list.filter((e) => e.scheduledDateTime >= from);
    }
    if (dateTo) {
      const to = dateTo + "T23:59:59.999Z";
      list = list.filter((e) => e.scheduledDateTime <= to);
    }
    return list;
  }, [events, statusFilter, medFilter, dateFrom, dateTo]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 rounded-lg bg-white p-4 ring-1 ring-tracker-brown/10">
        <div>
          <label className="mb-1 block text-xs font-medium text-tracker-brown">
            Status
          </label>
          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter((e.target.value as DoseStatus) || "")
            }
            className="rounded border border-tracker-brown/30 bg-white px-2 py-1 text-sm text-tracker-brown"
          >
            <option value="">All</option>
            <option value="taken">Taken</option>
            <option value="missed">Missed</option>
            <option value="pending">Pending</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-tracker-brown">
            Medication
          </label>
          <select
            value={medFilter}
            onChange={(e) => setMedFilter(e.target.value)}
            className="rounded border border-tracker-brown/30 bg-white px-2 py-1 text-sm text-tracker-brown"
          >
            <option value="">All</option>
            {medications.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-tracker-brown">
            From date
          </label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="rounded border border-tracker-brown/30 bg-white px-2 py-1 text-sm text-tracker-brown"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-tracker-brown">
            To date
          </label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="rounded border border-tracker-brown/30 bg-white px-2 py-1 text-sm text-tracker-brown"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-lg bg-tracker-bg ring-1 ring-tracker-brown/10">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-tracker-brown/20 bg-tracker-brown/5">
              <th className="px-4 py-3 font-semibold text-tracker-brown">
                Date & time
              </th>
              <th className="px-4 py-3 font-semibold text-tracker-brown">
                Medication
              </th>
              <th className="px-4 py-3 font-semibold text-tracker-brown">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-tracker-brown">
                  No dose events match the filters.
                </td>
              </tr>
            ) : (
              filtered.map((event) => {
                const med = medMap.get(event.medicationId);
                const date = new Date(event.scheduledDateTime);
                const dateStr = date.toLocaleDateString("en-US");
                const timeStr = date.toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                });
                return (
                  <tr
                    key={event.id}
                    className="border-b border-tracker-brown/10 last:border-b-0"
                  >
                    <td className="px-4 py-3 text-tracker-brown">
                      {dateStr} {timeStr}
                    </td>
                    <td className="px-4 py-3 text-tracker-brown">
                      {med?.name ?? event.medicationId}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          event.status === "taken"
                            ? "font-medium text-emerald-600"
                            : event.status === "missed"
                              ? "font-medium text-tracker-red"
                              : "text-tracker-brown"
                        }
                      >
                        {event.status}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
