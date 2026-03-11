import { PageLayout } from "./components/PageLayout";
import { ScheduleTable } from "./components/ScheduleTable";

export default function Home() {
  return (
    <PageLayout>
      <h1 className="mb-6 text-3xl font-bold uppercase tracking-wide text-tracker-brown">
        MEDS TRACKER
      </h1>
      <ScheduleTable />
    </PageLayout>
  );
}
