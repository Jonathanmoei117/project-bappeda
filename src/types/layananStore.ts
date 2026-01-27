import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { OPD, JenisPelayanan, FormPemohon } from './layanan';

type MasyarakatData = FormPemohon;

interface LayananState {
  // ===========================================================================
  // SECTION 1: DASHBOARD STATE (Persisted & Global)
  // ===========================================================================
  selectedOpd: OPD | null;
  selectedDate: Date | undefined;
  selectedYear: number | null;
  selectedJenisLayanan: JenisPelayanan | null;
  filteredJenisLayanan: JenisPelayanan[];
  
  isTableVisible: boolean;
  shouldRefetchLayanan: boolean;
  shouldRefetchDashboard: boolean;
  refreshTrigger: number;

  // ===========================================================================
  // SECTION 2: LAPORAN STANDAR STATE (In-Memory / Reset on Refresh)
  // ===========================================================================
  laporanDateFrom: Date | undefined;
  laporanDateTo: Date | undefined;
  isLaporanTableActive: boolean;
  laporanCachedData: JenisPelayanan[]; // Cache data agar tidak hilang saat navigasi

  // ===========================================================================
  // SECTION 3: DASHBOARD ACTIONS
  // ===========================================================================
  setSelectedOpd: (opd: OPD | null) => void;
  setSelectedDate: (date: Date | undefined) => void;
  setSelectedYear: (year: number | null) => void;
  setSelectedJenisLayanan: (jenisLayanan: JenisPelayanan | null) => void;
  setFilteredJenisLayanan: (jenisLayanan: JenisPelayanan[]) => void;
  
  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;

  // ===========================================================================
  // SECTION 4: LAPORAN ACTIONS
  // ===========================================================================
  setLaporanDateFrom: (date: Date | undefined) => void;
  setLaporanDateTo: (date: Date | undefined) => void;
  setIsLaporanTableActive: (active: boolean) => void;
  setLaporanCachedData: (data: JenisPelayanan[]) => void;

  // ===========================================================================
  // SECTION 5: UTILITY & SYSTEM ACTIONS
  // ===========================================================================
  setShouldRefetchLayanan: (status: boolean) => void;
  setShouldRefetchDashboard: (status: boolean) => void;
  triggerRefresh: () => void;
  clearAllSelection: () => void;

  // ===========================================================================
  // SECTION 6: LAYANAN MASYARAKAT STATE (In-Memory / Reset on Refresh)
  // ===========================================================================
  masyarakatDateFrom: Date | undefined;
  masyarakatDateTo: Date | undefined;
  isMasyarakatTableActive: boolean;
  masyarakatCachedData: MasyarakatData[];

  // ===========================================================================
  // SECTION 7: LAYANAN MASYARAKAT ACTIONS
  // ===========================================================================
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
      selectedDate: new Date(),
      selectedYear: null,
      selectedJenisLayanan: null,
      filteredJenisLayanan: [],
      
      isTableVisible: false,
      shouldRefetchLayanan: false,
      shouldRefetchDashboard: false,
      refreshTrigger: 0,

      // -----------------------------------------------------------------------
      // INITIAL STATE: LAPORAN
      // -----------------------------------------------------------------------
      laporanDateFrom: undefined,
      laporanDateTo: undefined,
      isLaporanTableActive: false,
      laporanCachedData: [],

      // -----------------------------------------------------------------------
      // ACTIONS: DASHBOARD LOGIC
      // -----------------------------------------------------------------------
      setSelectedOpd: (opd) =>
        set({
          selectedOpd: opd,
          isTableVisible: false,
          selectedJenisLayanan: null,
          filteredJenisLayanan: [],
        }),

      setSelectedDate: (date) =>
        set({
          selectedDate: date,
          isTableVisible: false, // Reset tabel dashboard jika tanggal ganti
        }),

      setSelectedYear: (year) => set({ selectedYear: year }),
      setSelectedJenisLayanan: (jenis) => set({ selectedJenisLayanan: jenis }),
      setFilteredJenisLayanan: (jenis) => set({ filteredJenisLayanan: jenis }),

      toggleTableVisibility: () =>
        set((state) => ({ isTableVisible: !state.isTableVisible })),

      setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),

      // -----------------------------------------------------------------------
      // ACTIONS: LAPORAN LOGIC
      // -----------------------------------------------------------------------
      setLaporanDateFrom: (date) => set({ laporanDateFrom: date }),
      setLaporanDateTo: (date) => set({ laporanDateTo: date }),
      setIsLaporanTableActive: (active) => set({ isLaporanTableActive: active }),
      setLaporanCachedData: (data) => set({ laporanCachedData: data }),

      // -----------------------------------------------------------------------
      // ACTIONS: UTILITY
      // -----------------------------------------------------------------------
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

        // -----------------------------------------------------------------------
        // INITIAL STATE: LAYANAN MASYARAKAT
        // -----------------------------------------------------------------------
        masyarakatDateFrom: undefined,
        masyarakatDateTo: undefined,
        isMasyarakatTableActive: false,
        masyarakatCachedData: [],

        // -----------------------------------------------------------------------
        // ACTIONS: LAYANAN MASYARAKAT
        // -----------------------------------------------------------------------
        setMasyarakatDateFrom: (date) => set({ masyarakatDateFrom: date }),
        setMasyarakatDateTo: (date) => set({ masyarakatDateTo: date }),
        setIsMasyarakatTableActive: (active) => set({ isMasyarakatTableActive: active }),
        setMasyarakatCachedData: (data) => set({ masyarakatCachedData: data }),
    }),
    {
      name: 'layanan-storage',
      storage: createJSONStorage(() => localStorage),
      // [PENTING] Konfigurasi Persistensi: Hanya simpan state dashboard yang penting
      partialize: (state) => ({
        selectedOpd: state.selectedOpd,
        selectedDate: state.selectedDate,
      }),
    }
  )
);