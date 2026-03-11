"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { PageLayout } from "@/app/components/PageLayout";
import {
  exportDataAsJSON,
  importData,
  encodeShareUrl,
  decodeShareUrl,
  type ImportMode,
} from "@/app/lib/sharing";
import {
  saveMedications,
  saveScheduleRules,
  saveDoseEvents,
  saveScheduleMeta,
  generateId,
} from "@/app/lib/storage";
import type {
  Medication,
  ScheduleRule,
  DoseEvent,
  ScheduleMeta,
} from "@/app/lib/types";

export function ShareContent() {
  const searchParams = useSearchParams();
  const [importText, setImportText] = useState("");
  const [importMode, setImportMode] = useState<ImportMode>("replace");
  const [importResult, setImportResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [shareLink, setShareLink] = useState("");
  const [mounted, setMounted] = useState(false);

  const applyDecodedPayload = useCallback(
    (payload: {
      medications: Medication[];
      scheduleRules: ScheduleRule[];
      doseEvents: DoseEvent[];
      scheduleMeta: ScheduleMeta | null;
    }) => {
      const idMap = new Map<string, string>();
      const newMeds = payload.medications.map((m) => {
        const newId = generateId();
        idMap.set(m.id, newId);
        return { ...m, id: newId };
      });
      const newRules = payload.scheduleRules.map((r) => ({
        ...r,
        id: generateId(),
        medicationId: idMap.get(r.medicationId) ?? r.medicationId,
      }));
      const newEvents = payload.doseEvents.map((e) => ({
        ...e,
        id: generateId(),
        medicationId: idMap.get(e.medicationId) ?? e.medicationId,
      }));
      saveMedications(newMeds);
      saveScheduleRules(newRules);
      saveDoseEvents(newEvents);
      if (payload.scheduleMeta) saveScheduleMeta(payload.scheduleMeta);
    },
    []
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || typeof window === "undefined") return;
    const snapshotParam = searchParams.get("snapshot");
    if (!snapshotParam) return;
    const payload = decodeShareUrl(snapshotParam);
    if (payload) {
      applyDecodedPayload(payload);
      window.history.replaceState({}, "", "/share");
    }
  }, [mounted, searchParams, applyDecodedPayload]);

  const handleExportDownload = () => {
    const json = exportDataAsJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `meds-tracker-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyExport = async () => {
    const json = exportDataAsJSON();
    await navigator.clipboard.writeText(json);
    setImportResult({ success: true, message: "Copied to clipboard." });
    setTimeout(() => setImportResult(null), 2000);
  };

  const handleImport = () => {
    const result = importData(importText, importMode);
    setImportResult(
      result.success
        ? { success: true, message: "Data imported successfully." }
        : { success: false, message: result.error ?? "Import failed." }
    );
    if (result.success) setImportText("");
  };

  const handleGenerateLink = () => {
    const encoded = encodeShareUrl();
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/share?snapshot=${encoded}`
        : "";
    setShareLink(url);
    if (url) navigator.clipboard.writeText(url).catch(() => {});
  };

  if (!mounted) {
    return (
      <PageLayout title="Share">
        <p className="text-tracker-brown">Loading…</p>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Share">
      <div className="space-y-8">
        <section className="rounded-xl border border-tracker-brown/20 bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold text-tracker-brown">
            Export data
          </h2>
          <p className="mb-4 text-sm text-tracker-brown">
            Download or copy your medications, schedule, and history as JSON.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleExportDownload}
              className="rounded-lg bg-tracker-orange px-4 py-2 font-medium text-white hover:bg-tracker-orange/90"
            >
              Download JSON
            </button>
            <button
              type="button"
              onClick={handleCopyExport}
              className="rounded-lg border border-tracker-brown/30 bg-white px-4 py-2 font-medium text-tracker-brown hover:bg-tracker-brown/5"
            >
              Copy to clipboard
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-tracker-brown/20 bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold text-tracker-brown">
            Generate share link
          </h2>
          <p className="mb-4 text-sm text-tracker-brown">
            Create a link that others can open to load a read-only snapshot of
            your current data into their app (replacing their data).
          </p>
          <button
            type="button"
            onClick={handleGenerateLink}
            className="rounded-lg bg-tracker-brown px-4 py-2 font-medium text-white hover:bg-tracker-brown/90"
          >
            Generate link
          </button>
          {shareLink ? (
            <div className="mt-3 rounded-lg bg-tracker-bg p-3">
              <p className="mb-1 text-xs font-medium text-tracker-brown">
                Link (copied to clipboard):
              </p>
              <a
                href={shareLink}
                className="break-all text-sm text-tracker-orange hover:underline"
              >
                {shareLink}
              </a>
            </div>
          ) : null}
        </section>

        <section className="rounded-xl border border-tracker-brown/20 bg-white p-6">
          <h2 className="mb-3 text-lg font-semibold text-tracker-brown">
            Import data
          </h2>
          <p className="mb-4 text-sm text-tracker-brown">
            Paste exported JSON or upload a file to replace or merge with your
            current data.
          </p>
          <div className="mb-3 flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="importMode"
                checked={importMode === "replace"}
                onChange={() => setImportMode("replace")}
                className="text-tracker-orange"
              />
              <span className="text-sm text-tracker-brown">Replace all</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="importMode"
                checked={importMode === "merge"}
                onChange={() => setImportMode("merge")}
                className="text-tracker-orange"
              />
              <span className="text-sm text-tracker-brown">Merge</span>
            </label>
          </div>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            placeholder='Paste JSON here or paste from "Copy to clipboard"…'
            rows={6}
            className="mb-3 w-full rounded-lg border border-tracker-brown/30 bg-white px-3 py-2 font-mono text-sm text-tracker-brown focus:border-tracker-orange focus:outline-none focus:ring-1 focus:ring-tracker-orange"
          />
          <input
            type="file"
            accept=".json,application/json"
            className="mb-3 block w-full text-sm text-tracker-brown"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                setImportText(String(reader.result ?? ""));
              };
              reader.readAsText(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={handleImport}
            disabled={!importText.trim()}
            className="rounded-lg bg-tracker-orange px-4 py-2 font-medium text-white hover:bg-tracker-orange/90 disabled:opacity-50"
          >
            Import
          </button>
          {importResult && (
            <p
              className={
                importResult.success
                  ? "mt-3 text-sm text-emerald-600"
                  : "mt-3 text-sm text-red-600"
              }
            >
              {importResult.message}
            </p>
          )}
        </section>
      </div>
    </PageLayout>
  );
}
