import { create } from "zustand";
import { persist } from "zustand/middleware";
import { OPD, JenisPelayanan } from "./layanan";

interface LayananState {
  // === State ===
  selectedOpd: OPD | null;
  selectedYear: number | null;
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // === Actions ===
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedYear: (year: number | null) => void;
  setSelectedJenisLayanan: (jenisLayanan: JenisPelayanan | null) => void;
  setFilteredJenisLayanan: (jenisLayanan: JenisPelayanan[]) => void;

  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;

  setShouldRefetchLayanan: (status: boolean) => void;
  setShouldRefetchDashboard: (status: boolean) => void;
  triggerRefresh: () => void;

  clearAllSelection: () => void;
}

export const useLayananStore = create<LayananState>()(
  persist(
    (set) => ({
      // === Initial State ===
      selectedOpd: null,
      selectedYear: null,
      selectedJenisLayanan: null,
      filteredJenisLayanan: [],
      isTableVisible: false,
      shouldRefetchLayanan: false,
      shouldRefetchDashboard: false,
      refreshTrigger: 0,

      // === Actions ===
      setSelectedOpd: (opd) =>
        set({
          selectedOpd: opd,
          selectedJenisLayanan: null, // Reset saat OPD berubah
          filteredJenisLayanan: [], // Reset daftar jenis layanan
        }),

      setSelectedYear: (year) =>
        set({
          selectedYear: year,
        }),

      setSelectedJenisLayanan: (jenisLayanan) =>
        set({ selectedJenisLayanan: jenisLayanan }),

      setFilteredJenisLayanan: (jenisLayanan) =>
        set({ filteredJenisLayanan: jenisLayanan }),

      toggleTableVisibility: () =>
        set((state) => ({ isTableVisible: !state.isTableVisible })),

      setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),

      setShouldRefetchLayanan: (status) =>
        set({ shouldRefetchLayanan: status }),

      setShouldRefetchDashboard: (status) =>
        set({ shouldRefetchDashboard: status }),

      triggerRefresh: () =>
        set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),

      clearAllSelection: () =>
        set({
          selectedOpd: null,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
          isTableVisible: false,
        }),
    }),
    {
      name: "layanan-storage", // nama key di localStorage
      partialize: (state) => ({
        selectedOpd: state.selectedOpd,
        selectedYear: state.selectedYear,
        isTableVisible: state.isTableVisible,
      }),
    }
  )
);
