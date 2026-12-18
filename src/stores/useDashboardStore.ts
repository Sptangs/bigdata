import { create } from 'zustand';

export type DatasetLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export type OjolModeFilter = 'ALL' | 'BIKE' | 'CAR' | 'FOOD' | 'SHOP';

interface DashboardState {
  searchQuery: string;
  modeFilter: OjolModeFilter;
  datasetStatus: DatasetLoadStatus;
  datasetError: string | null;
  sidebarCollapsed: boolean;
  setSearchQuery: (query: string) => void;
  setModeFilter: (mode: OjolModeFilter) => void;
  setDatasetStatus: (status: DatasetLoadStatus, error?: string | null) => void;
  toggleSidebar: () => void;
}

export const useDashboardStore = create<DashboardState>((set) => ({
  searchQuery: '',
  modeFilter: 'ALL',
  datasetStatus: 'idle',
  datasetError: null,
  sidebarCollapsed: false,
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setModeFilter: (modeFilter) => set({ modeFilter }),
  setDatasetStatus: (datasetStatus, datasetError = null) => set({ datasetStatus, datasetError }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
