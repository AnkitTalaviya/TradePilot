import { runtimeConfig } from "@/app/runtime-config";
import { PageHeader } from "@/components/layout/page-header";
import { SectionCard } from "@/components/cards/section-card";
import { DataTable } from "@/components/tables/data-table";
import { StatusPill } from "@/components/ui/status-pill";

const runtimeRows = [
  {
    key: "Application Name",
    value: runtimeConfig.appName,
    posture: <StatusPill label="Loaded" status="connected" />
  },
  {
    key: "API Base URL",
    value: runtimeConfig.apiBaseUrl,
    posture: <StatusPill label="Configured" status="ready" />
  },
  {
    key: "WebSocket URL",
    value: runtimeConfig.wsBaseUrl,
    posture: <StatusPill label="Configured" status="ready" />
  },
  {
    key: "Default Refresh",
    value: `${runtimeConfig.defaultRefreshMs} ms`,
    posture: <StatusPill label="Configured" status="ready" />
  }
];

export function SettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Runtime"
        title="Settings"
        description="This page exposes the early runtime configuration surface so environments stay explicit as the platform grows into live integrations."
      />

      <SectionCard
        title="Frontend runtime configuration"
        description="These values are loaded from Vite environment variables and should remain environment-specific rather than hard-coded into the app."
      >
        <DataTable
          columns={[
            { key: "key", header: "Key" },
            { key: "value", header: "Value" },
            { key: "posture", header: "Status", className: "whitespace-nowrap" }
          ]}
          rows={runtimeRows}
        />
      </SectionCard>
    </div>
  );
}
