import { Menu, RadioTower, Search, ShieldCheck } from "lucide-react";
import { navigationItems } from "@tradepilot/shared";
import { useLocation } from "react-router-dom";
import { runtimeConfig } from "@/app/runtime-config";
import { useAppStore } from "@/app/store/use-app-store";
import { StatusPill } from "@/components/ui/status-pill";
import { Surface } from "@/components/ui/surface";

interface AppTopbarProps {
  onMenuClick: () => void;
}

export function AppTopbar({ onMenuClick }: AppTopbarProps) {
  const location = useLocation();
  const realtimeStatus = useAppStore((state) => state.realtimeStatus);
  const activeItem =
    navigationItems.find((item) => item.path === location.pathname) ??
    navigationItems[0];

  return (
    <div className="sticky top-0 z-30 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-6">
      <Surface className="border-border/60 bg-surface/70 px-4 py-4 sm:px-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex items-start gap-3">
            <button
              type="button"
              className="rounded-2xl border border-border/70 p-2 text-slate-300 transition hover:border-accent/40 hover:text-white lg:hidden"
              onClick={onMenuClick}
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-slate-500">
                Active Workspace
              </p>
              <div>
                <h2 className="font-display text-xl font-semibold text-white">
                  {activeItem.title}
                </h2>
                <p className="text-sm text-slate-400">
                  {activeItem.description}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-background/50 px-4 py-3 text-slate-400">
              <Search className="h-4 w-4" />
              <span className="text-sm">Market, symbol, source, or module</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill label={`Realtime ${realtimeStatus}`} status={realtimeStatus} />
              <StatusPill label="Paper Mode" status="warning" />
              <span className="inline-flex items-center gap-2 rounded-full border border-border/70 px-3 py-1.5 text-xs uppercase tracking-[0.18em] text-slate-300">
                <ShieldCheck className="h-3.5 w-3.5 text-success" />
                {runtimeConfig.appName}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-border/70 px-3 py-1.5 text-xs uppercase tracking-[0.18em] text-slate-400">
                <RadioTower className="h-3.5 w-3.5 text-info" />
                API Ready
              </span>
            </div>
          </div>
        </div>
      </Surface>
    </div>
  );
}
