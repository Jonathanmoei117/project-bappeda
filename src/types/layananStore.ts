import { create } from "zustand";
import { OPD, JenisPelayanan } from "./layanan";

interface LayananState {
  // === State ===
  selectedOpd: OPD | null;
  selectedYear: number | null;
  selectedMonth: string | null; // [BARU] Tambahan State Bulan
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // === Actions ===
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedYear: (year: number | null) => void;
  setSelectedMonth: (month: string | null) => void; // [BARU] Action set Bulan
  setSelectedJenisLayanan: (jenisLayanan: JenisPelayanan | null) => void;
  setFilteredJenisLayanan: (jenisLayanan: JenisPelayanan[]) => void;

  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;

  setShouldRefetchLayanan: (status: boolean) => void;
  setShouldRefetchDashboard: (status: boolean) => void;
  triggerRefresh: () => void;

  clearAllSelection: () => void;
}

export const useLayananStore = create<LayananState>((set) => ({
  // === Initial State ===
  selectedOpd: null,
  selectedYear: null,
  selectedMonth: String(new Date().getMonth() + 1), // [BARU] Default ke bulan sekarang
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
      isTableVisible: false,
      selectedJenisLayanan: null,
      filteredJenisLayanan: [],
    }),

  setSelectedYear: (year) =>
    set({
      selectedYear: year,
      isTableVisible: false, // Reset tabel kalau tahun ganti
    }),

  // [BARU] Action Set Bulan
  setSelectedMonth: (month) =>
    set({
      selectedMonth: month,
      isTableVisible: false, // Reset tabel kalau bulan ganti
    }),

  setSelectedJenisLayanan: (jenisLayanan) =>
    set({ selectedJenisLayanan: jenisLayanan }),

  setFilteredJenisLayanan: (jenisLayanan) =>
    set({ filteredJenisLayanan: jenisLayanan }),

  toggleTableVisibility: () =>
    set((state) => ({ isTableVisible: !state.isTableVisible })),

  setTableVisibility: (isVisible) =>
    set({ isTableVisible: isVisible }),

  setShouldRefetchLayanan: (status) =>
    set({ shouldRefetchLayanan: status }),

  setShouldRefetchDashboard: (status) =>
    set({ shouldRefetchDashboard: status }),

  triggerRefresh: () =>
    set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),

  clearAllSelection: () =>
    set({
      selectedOpd: null,
      selectedYear: null,
      selectedMonth: String(new Date().getMonth() + 1), // Reset ke bulan ini
      selectedJenisLayanan: null,
      filteredJenisLayanan: [],
      isTableVisible: false,
    }),
}));