import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";

export function NotFoundPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Navigation"
        title="Page not found"
        description="The route you requested does not exist in the current TradePilot AI workspace scaffold."
      />

      <SectionCard
        title="Return to the dashboard"
        description="Use the workspace navigation to continue exploring the initialized platform shell."
      >
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm font-medium text-white transition hover:border-accent/50 hover:bg-accent/15"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </Link>
      </SectionCard>
    </div>
  );
}
