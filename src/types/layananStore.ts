import { create } from 'zustand';
import { DateRange } from "react-day-picker";
import { persist, createJSONStorage } from 'zustand/middleware';
import { OPD, JenisPelayanan } from './layanan';

interface LayananState {
  // === State ===
  selectedOpd: OPD | null;
  selectedDate: DateRange | undefined; // [UBAH] Jadi satu variable Date
  selectedYear: number | null;
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // === Actions ===
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedDate: (range: DateRange | undefined) => void;// [UBAH] Action Date
  setSelectedYear: (year: number | null) => void;
  setSelectedJenisLayanan: (jenisLayanan: JenisPelayanan | null) => void;
  setFilteredJenisLayanan: (jenisLayanan: JenisPelayanan[]) => void;
  setIsTableVisible: (visible: boolean) => void;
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
      selectedDate: undefined, // Default hari ini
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
        
      // [UBAH] Action Set Date
     setSelectedDate: (date) =>
        set({
          selectedDate: date,
          // Kita tidak mereset tabel di sini agar user bisa pilih tanggal dulu baru klik Aktifkan
          // isTableVisible: false, 
        }),

      setSelectedJenisLayanan: (jenis) => set({ selectedJenisLayanan: jenis }),
      setFilteredJenisLayanan: (jenis) => set({ filteredJenisLayanan: jenis }),

      toggleTableVisibility: () =>
        set((state) => ({ isTableVisible: !state.isTableVisible })),

      setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),
      setIsTableVisible: (isVisible) => set({ isTableVisible: isVisible }),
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
        selectedDate: state.selectedDate, // Simpan date
      }),
    }
  )
);