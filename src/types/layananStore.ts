import { create } from "zustand";
import { OPD } from "./layanan";

interface LayananState {
  selectedOpd: OPD | null;
  selectedYear: number | null;
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean; // Untuk me-refresh tabel layanan
  shouldRefetchDashboard: boolean; // Untuk me-refresh statistik dashboard
  refreshTrigger: number; // Tambah ini
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedYear: (year: number | null) => void;
  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;
  setShouldRefetchLayanan: (status: boolean) => void;
  setShouldRefetchDashboard: (status: boolean) => void;
  triggerRefresh: () => void;
}

export const useLayananStore = create<LayananState>((set) => ({
  selectedOpd: null,
  selectedYear: null,
  isTableVisible: false,
  shouldRefetchLayanan: false,
  shouldRefetchDashboard: false,
  refreshTrigger: 0, // Initial value
  setSelectedOpd: (opd) => set(() => ({ selectedOpd: opd, isTableVisible: false })),
  setSelectedYear: (year) => set(() => ({ selectedYear: year, isTableVisible: false })),
  toggleTableVisibility: () => set((state) => ({ isTableVisible: !state.isTableVisible })),
  setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),
  setShouldRefetchLayanan: (status) => set({ shouldRefetchLayanan: status }),
  setShouldRefetchDashboard: (status) => set({ shouldRefetchDashboard: status }),
  triggerRefresh: () => set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),
}));
