import type { ScheduleMeta } from "@/app/lib/types";

interface ScheduleFooterProps {
  meta: ScheduleMeta | null;
}

export function ScheduleFooter({ meta }: ScheduleFooterProps) {
  const effectiveFrom = meta?.effectiveFrom
    ? new Date(meta.effectiveFrom).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";
  const notes = meta?.notes ?? "";

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="rounded-xl bg-tracker-bg px-4 py-3 shadow-sm ring-1 ring-tracker-brown/10">
        <p className="font-semibold text-tracker-brown">
          effective from: {effectiveFrom}
        </p>
      </div>
      {notes ? (
        <div className="rounded-xl bg-tracker-bg px-4 py-3 shadow-sm ring-1 ring-tracker-brown/10">
          <p className="font-semibold text-tracker-brown">{notes}</p>
        </div>
      ) : null}
    </div>
  );
}
