import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { OPD, JenisPelayanan } from './layanan';

interface LayananState {
  // === State ===
  selectedOpd: OPD | null;
  selectedYear: number | null;
  selectedMonth: string | null; // [PENTING] Fitur Filter Bulan
  
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // === Actions ===
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedYear: (year: number | null) => void;
  setSelectedMonth: (month: string | null) => void; // [PENTING] Action Bulan
  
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
      selectedYear: new Date().getFullYear(),
      selectedMonth: String(new Date().getMonth() + 1), // Default bulan ini
      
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
          isTableVisible: false, // Reset tabel jika OPD ganti
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
        }),

      setSelectedYear: (year) =>
        set({
          selectedYear: year,
          isTableVisible: false, // Reset tabel jika Tahun ganti
        }),

      setSelectedMonth: (month) =>
        set({
          selectedMonth: month,
          isTableVisible: false, // Reset tabel jika Bulan ganti
        }),

      setSelectedJenisLayanan: (jenis) => set({ selectedJenisLayanan: jenis }),
      setFilteredJenisLayanan: (jenis) => set({ filteredJenisLayanan: jenis }),

      toggleTableVisibility: () =>
        set((state) => ({ isTableVisible: !state.isTableVisible })),

      setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),

      setShouldRefetchLayanan: (val) => set({ shouldRefetchLayanan: val }),
      setShouldRefetchDashboard: (val) => set({ shouldRefetchDashboard: val }),

      triggerRefresh: () =>
        set((state) => ({ refreshTrigger: state.refreshTrigger + 1 })),

      clearAllSelection: () =>
        set({
          selectedOpd: null,
          selectedYear: null,
          selectedMonth: null,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
          isTableVisible: false,
        }),
    }),
    {
      name: 'layanan-storage', // Simpan ke LocalStorage
      storage: createJSONStorage(() => localStorage),
      // Kita pilih data mana saja yang mau diingat browser
      partialize: (state) => ({
        selectedOpd: state.selectedOpd,
        selectedYear: state.selectedYear,
        selectedMonth: state.selectedMonth,
      }),
    }
  )
);