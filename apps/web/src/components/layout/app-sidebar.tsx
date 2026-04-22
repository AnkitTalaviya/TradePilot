import {
  Activity,
  LayoutDashboard,
  Menu,
  Newspaper,
  Radar,
  Settings,
  Star,
  Wallet
} from "lucide-react";
import {
  APP_NAME,
  APP_TAGLINE,
  type NavigationIcon,
  navigationItems
} from "@tradepilot/shared";
import { NavLink } from "react-router-dom";
import { Surface } from "@/components/ui/surface";
import { cn } from "@/lib/cn";

interface AppSidebarProps {
  open: boolean;
  onClose: () => void;
}

const iconMap: Record<NavigationIcon, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  radar: Radar,
  newspaper: Newspaper,
  star: Star,
  signal: Activity,
  wallet: Wallet,
  settings: Settings
};

export function AppSidebar({ open, onClose }: AppSidebarProps) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 w-72 transform p-4 transition-transform duration-300 lg:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}
    >
      <Surface className="flex h-full flex-col overflow-hidden">
        <div className="flex items-start justify-between border-b border-border/60 px-5 py-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">
              Trading Research
            </p>
            <div>
              <h1 className="font-display text-xl font-semibold text-white">
                {APP_NAME}
              </h1>
              <p className="mt-2 text-sm leading-6 text-slate-400">
                {APP_TAGLINE}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="rounded-full border border-border/70 p-2 text-slate-300 transition hover:border-accent/40 hover:text-white lg:hidden"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
          {navigationItems.map((item) => {
            const Icon = iconMap[item.icon];

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    "group flex items-start gap-3 rounded-2xl border px-4 py-3 transition",
                    isActive
                      ? "border-accent/40 bg-accent/10 text-white"
                      : "border-transparent bg-transparent text-slate-400 hover:border-border/70 hover:bg-surfaceAlt/70 hover:text-white"
                  )
                }
              >
                <span className="mt-0.5 rounded-xl border border-white/5 bg-background/60 p-2 text-accent">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="space-y-1">
                  <span className="block font-medium">{item.title}</span>
                  <span className="block text-xs leading-5 text-slate-500 group-hover:text-slate-400">
                    {item.description}
                  </span>
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-border/60 px-5 py-4">
          <div className="rounded-2xl border border-accent/15 bg-accent/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">
              Platform Mode
            </p>
            <p className="mt-3 text-sm leading-6 text-slate-300">
              Research-first architecture with room for simulation, auditability,
              and explainable scoring.
            </p>
          </div>
        </div>
      </Surface>
    </aside>
  );
}
