import { create } from 'zustand';
import { AppState, LayoutType, LayoutConfig } from '../types';

const DEFAULT_LAYOUT_CONFIG: LayoutConfig = {
  topPadding: 100,
  bottomPadding: 100,
  sideMargin: 20,
  gap: 20,
};

export const useStore = create<AppState>((set) => ({
  photos: [],
  
  layout: 3, // Default to 3
  overlays: {
    1: null,
    2: null,
    3: null
  },
  printerWidth: 576, // Default 80mm pixel width
  countdownDuration: 3,
  layoutConfig: DEFAULT_LAYOUT_CONFIG,
  
  isPrinting: false,
  isUploading: false,
  qrUrl: null,

  addPhoto: (photo) => set((state) => ({ 
    photos: [...state.photos, photo] 
  })),
  
  setPhotos: (photos) => set({ photos }),
  
  resetSession: () => set({ 
    photos: [], 
    isPrinting: false, 
    isUploading: false, 
    qrUrl: null 
  }),

  setLayout: (layout: LayoutType) => set({ layout }),

  setOverlay: (layout: LayoutType, img: string | null) => set((state) => ({
    overlays: { ...state.overlays, [layout]: img }
  })),

  setPrinterWidth: (width: number) => set({ printerWidth: width }),
  
  setCountdownDuration: (seconds) => set({ countdownDuration: seconds }),

  setLayoutConfig: (config) => set((state) => ({
    layoutConfig: { ...state.layoutConfig, ...config }
  })),
  
  setIsPrinting: (status) => set({ isPrinting: status }),
  
  setIsUploading: (status) => set({ isUploading: status }),
  
  setQrUrl: (url) => set({ qrUrl: url }),
}));