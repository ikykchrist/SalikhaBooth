export type LayoutType = 1 | 2 | 3;

export interface LayoutConfig {
  topPadding: number;
  bottomPadding: number;
  sideMargin: number;
  gap: number;
}

export interface PhotoSession {
  id: string;
  photos: string[]; // Base64 strings
  timestamp: number;
}

export interface AppState {
  photos: string[];
  
  // Configuration
  layout: LayoutType; // Current selected layout
  overlays: Record<LayoutType, string | null>; // Map layout to overlay image
  printerWidth: number; // e.g., 384 (58mm) or 576 (80mm)
  countdownDuration: number;
  layoutConfig: LayoutConfig; // Fine-grain control
  
  // Status
  isPrinting: boolean;
  isUploading: boolean;
  qrUrl: string | null;
  
  // Actions
  addPhoto: (photo: string) => void;
  setPhotos: (photos: string[]) => void;
  resetSession: () => void;
  
  setLayout: (layout: LayoutType) => void;
  setOverlay: (layout: LayoutType, img: string | null) => void;
  setPrinterWidth: (width: number) => void;
  setCountdownDuration: (seconds: number) => void;
  setLayoutConfig: (config: Partial<LayoutConfig>) => void;
  
  setIsPrinting: (status: boolean) => void;
  setIsUploading: (status: boolean) => void;
  setQrUrl: (url: string | null) => void;
}

export interface StitchOptions {
  photos: string[];
  overlay: string | null;
  printerWidth: number;
  layoutCount: number;
  config: LayoutConfig;
}