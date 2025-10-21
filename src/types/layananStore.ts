import { create } from 'zustand';
import { OPD } from './layanan';

// Definisikan state dan action yang kita butuhkan
interface LayananState {
  selectedOpd: OPD | null;
  isTableVisible: boolean;
  setSelectedOpd: (opd: OPD | null) => void;
  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;
}

export const useLayananStore = create<LayananState>((set) => ({
  // State awal
  selectedOpd: null,
  isTableVisible: false,
  
  // Actions untuk mengubah state
  setSelectedOpd: (opd) => set({ selectedOpd: opd, isTableVisible: false }), // Reset visibilitas saat OPD baru dipilih
  toggleTableVisibility: () => set((state) => ({ isTableVisible: !state.isTableVisible })),
  setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),
}));
