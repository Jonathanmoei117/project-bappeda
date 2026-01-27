import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { DateRange } from "react-day-picker"; // Import dari library date picker
import { OPD, JenisPelayanan, FormPemohon } from './layanan';

// Tipe data untuk cache layanan masyarakat
type MasyarakatData = FormPemohon;

interface LayananState {
  // ===========================================================================
  // SECTION 1: DASHBOARD STATE (Global - Sesuai Punya Teman)
  // ===========================================================================
  selectedOpd: OPD | null;
  selectedDate: DateRange | undefined; // [UPDATE] Menggunakan DateRange agar cocok dengan DateFilter
  selectedYear: number | null;
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // ===========================================================================
  // SECTION 2: LAPORAN STANDAR STATE (Khusus Fitur Abang)
  // ===========================================================================
  laporanDateFrom: Date | undefined;
  laporanDateTo: Date | undefined;
  isLaporanTableActive: boolean;
  laporanCachedData: JenisPelayanan[]; 

  // ===========================================================================
  // SECTION 3: LAYANAN MASYARAKAT STATE (Khusus Fitur Abang)
  // ===========================================================================
  masyarakatDateFrom: Date | undefined;
  masyarakatDateTo: Date | undefined;
  isMasyarakatTableActive: boolean;
  masyarakatCachedData: MasyarakatData[];

  // ===========================================================================
  // ACTIONS
  // ===========================================================================
  
  // --- Dashboard Actions ---
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedDate: (range: DateRange | undefined) => void; // [UPDATE] Menerima DateRange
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

  // --- Laporan Actions (Khusus Abang) ---
  setLaporanDateFrom: (date: Date | undefined) => void;
  setLaporanDateTo: (date: Date | undefined) => void;
  setIsLaporanTableActive: (active: boolean) => void;
  setLaporanCachedData: (data: JenisPelayanan[]) => void;

  // --- Masyarakat Actions (Khusus Abang) ---
  setMasyarakatDateFrom: (date: Date | undefined) => void;
  setMasyarakatDateTo: (date: Date | undefined) => void;
  setIsMasyarakatTableActive: (active: boolean) => void;
  setMasyarakatCachedData: (data: MasyarakatData[]) => void;
}

export const useLayananStore = create<LayananState>()(
  persist(
    (set) => ({
      // -----------------------------------------------------------------------
      // INITIAL STATE: DASHBOARD
      // -----------------------------------------------------------------------
      selectedOpd: null,
      selectedDate: undefined,
      selectedYear: null,
      selectedJenisLayanan: null,
      filteredJenisLayanan: [],
      
      isTableVisible: false,
      shouldRefetchLayanan: false,
      shouldRefetchDashboard: false,
      refreshTrigger: 0,

      // -----------------------------------------------------------------------
      // INITIAL STATE: LAPORAN (ABANG)
      // -----------------------------------------------------------------------
      laporanDateFrom: undefined,
      laporanDateTo: undefined,
      isLaporanTableActive: false,
      laporanCachedData: [],

      // -----------------------------------------------------------------------
      // INITIAL STATE: MASYARAKAT (ABANG)
      // -----------------------------------------------------------------------
      masyarakatDateFrom: undefined,
      masyarakatDateTo: undefined,
      isMasyarakatTableActive: false,
      masyarakatCachedData: [],

      // -----------------------------------------------------------------------
      // ACTIONS IMPLEMENTATION
      // -----------------------------------------------------------------------
      setSelectedOpd: (opd) => 
        set({ 
          selectedOpd: opd,
          // Reset child states saat OPD berubah
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
          isTableVisible: false 
        }),

      setSelectedDate: (range) => 
        set({ 
          selectedDate: range 
        }),

      setSelectedYear: (year) => 
        set({ 
          selectedYear: year 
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
          selectedYear: null,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
          isTableVisible: false,
        }),

      // --- Actions Laporan (Abang) ---
      setLaporanDateFrom: (date) => set({ laporanDateFrom: date }),
      setLaporanDateTo: (date) => set({ laporanDateTo: date }),
      setIsLaporanTableActive: (active) => set({ isLaporanTableActive: active }),
      setLaporanCachedData: (data) => set({ laporanCachedData: data }),

      // --- Actions Masyarakat (Abang) ---
      setMasyarakatDateFrom: (date) => set({ masyarakatDateFrom: date }),
      setMasyarakatDateTo: (date) => set({ masyarakatDateTo: date }),
      setIsMasyarakatTableActive: (active) => set({ isMasyarakatTableActive: active }),
      setMasyarakatCachedData: (data) => set({ masyarakatCachedData: data }),
    }),
    {
      name: 'layanan-storage',
      storage: createJSONStorage(() => localStorage),
      // Hanya persist bagian dashboard utama agar tidak memberatkan localstorage
      partialize: (state) => ({
        selectedOpd: state.selectedOpd,
        selectedDate: state.selectedDate,
        selectedYear: state.selectedYear,
      }),
    }
  )
);