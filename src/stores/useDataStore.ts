import { create } from 'zustand';
import { computeDatasetSummary } from '@/lib/aggregations';
import { loadAllDatasets } from '@/lib/csvLoader';
import { useDashboardStore } from '@/stores/useDashboardStore';
import type {
  CleanTransaction,
  DatasetSummary,
  ModelEvaluation,
  ModelPredictionRow,
  PredictionTransaction,
  RawTransaction,
} from '@/types/ojol';

interface DataState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  error: string | null;
  raw: RawTransaction[];
  clean: CleanTransaction[];
  predictions: PredictionTransaction[];
  evaluations: ModelEvaluation[];
  tfPredictions: ModelPredictionRow[];
  rfPredictions: ModelPredictionRow[];
  lrPredictions: ModelPredictionRow[];
  summary: DatasetSummary | null;
  loadData: () => Promise<void>;
}

let inFlightPromise: Promise<void> | null = null;

export const useDataStore = create<DataState>((set, get) => ({
  status: 'idle',
  error: null,
  raw: [],
  clean: [],
  predictions: [],
  evaluations: [],
  tfPredictions: [],
  rfPredictions: [],
  lrPredictions: [],
  summary: null,
  loadData: async () => {
    if (get().status === 'ready') return;
    if (inFlightPromise) return inFlightPromise;

    set({ status: 'loading', error: null });
    useDashboardStore.getState().setDatasetStatus('loading');

    inFlightPromise = (async () => {
      try {
        const data = await loadAllDatasets();
        const summary = computeDatasetSummary(data.raw, data.clean, data.predictions);
        set({
          status: 'ready',
          error: null,
          ...data,
          summary,
        });
        useDashboardStore.getState().setDatasetStatus('ready');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Gagal memuat dataset CSV';
        set({ status: 'error', error: message });
        useDashboardStore.getState().setDatasetStatus('error', message);
      } finally {
        inFlightPromise = null;
      }
    })();

    return inFlightPromise;
  },
}));
