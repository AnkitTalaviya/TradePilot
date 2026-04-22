import { create } from "zustand";

export type RealtimeStatus = "connected" | "ready" | "degraded" | "offline";

interface AppState {
  sidebarOpen: boolean;
  realtimeStatus: RealtimeStatus;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;
  setRealtimeStatus: (status: RealtimeStatus) => void;
}

export const useAppStore = create<AppState>((set) => ({
  sidebarOpen: false,
  realtimeStatus: "ready",
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  setRealtimeStatus: (status) => set({ realtimeStatus: status })
}));
