import { create } from 'zustand';

interface LayananState {
  isTableVisible: boolean;
  toggleTableVisibility: () => void;
  setTableVisibility: (isVisible: boolean) => void;
}

export const useLayananStore = create<LayananState>((set) => ({
  isTableVisible: false,
  toggleTableVisibility: () => set((state) => ({ isTableVisible: !state.isTableVisible })),
  setTableVisibility: (isVisible) => set({ isTableVisible: isVisible }),
}));