import { Suspense } from "react";
import { ShareContent } from "./ShareContent";
import { PageLayout } from "@/app/components/PageLayout";

export default function SharePage() {
  return (
    <Suspense
      fallback={
        <PageLayout title="Share">
          <p className="text-tracker-brown">Loading…</p>
        </PageLayout>
      }
    >
      <ShareContent />
    </Suspense>
  );
}
