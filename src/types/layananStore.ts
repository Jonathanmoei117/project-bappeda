import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { OPD, JenisPelayanan } from './layanan';

interface LayananState {
  // === State ===
  selectedOpd: OPD | null;
  selectedDate: Date | undefined; // [UBAH] Menggunakan Date, bukan DateRange
  selectedYear: number | null;
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // === Actions ===
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedDate: (date: Date | undefined) => void; // [UBAH] Action menerima Date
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
      selectedDate: new Date(), // [UBAH] Default hari ini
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
          isTableVisible: false,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
        }),

      setSelectedYear: (year) =>
        set({
          selectedYear: year,
        }),
        
      // [UBAH] Action Set Date sesuai tipe Date
      setSelectedDate: (date) =>
        set({
          selectedDate: date,
          isTableVisible: false, // Reset tabel jika Tanggal ganti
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
          selectedDate: undefined,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
          isTableVisible: false,
        }),
    }),
    {
      name: 'layanan-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        selectedOpd: state.selectedOpd,
        selectedDate: state.selectedDate, // [UBAH] Simpan date agar tidak hilang saat refresh
      }),
    }
  )
);