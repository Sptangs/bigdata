export type OjolMode = 'BIKE' | 'FOOD' | 'CAR' | 'SHOP';
export type PredictionLabel = 'TRANSPORT' | 'NON-TRANSPORT';

export interface RawTransaction {
  id: number;
  date: string;
  mode: string;
  from_alamat: string;
  from_kelurahan: string;
  from_kecamatan: string;
  from_latlng: string;
  to_alamat: string;
  to_kelurahan: string;
  to_kecamatan: string;
}

export interface CleanTransaction {
  id: number;
  tanggal: string;
  order_start: string;
  order_end: string;
  durasi_menit: number | null;
  mode: OjolMode;
  jam_order: number;
  hari_order: number;
  from_alamat: string;
  from_kelurahan: string;
  from_kecamatan: string;
  from_lat: number | null;
  from_lng: number | null;
  to_alamat: string;
  to_kelurahan: string;
  to_kecamatan: string;
  antar_kecamatan: 0 | 1;
  label_transport: 0 | 1;
}

export interface PredictionTransaction {
  id: number;
  tanggal: string;
  durasi_menit: number | null;
  mode: OjolMode;
  jam_order: number;
  hari_order: number;
  from_alamat: string;
  from_kelurahan: string;
  from_kecamatan: string;
  from_lat: number | null;
  from_lng: number | null;
  to_alamat: string;
  to_kelurahan: string;
  to_kecamatan: string;
  antar_kecamatan: 0 | 1;
  label_transport: 0 | 1;
  p_tf: number;
  pred_tf: PredictionLabel;
  p_rf: number;
  pred_rf: PredictionLabel;
  p_lr: number;
  pred_lr: PredictionLabel;
  t_tf: 0 | 1;
  t_rf: 0 | 1;
  t_lr: 0 | 1;
  votes: 0 | 1 | 2 | 3;
  agree: 0 | 1;
}

export interface ModelEvaluation {
  model: string;
  akurasi_test: number;
  roc_auc_test: number;
  rmse: number | null;
  r2: number | null;
}

export interface ModelPredictionRow {
  id: number;
  mode: OjolMode;
  from_kecamatan: string;
  to_kecamatan: string;
  jam_order: number;
  hari_order: number;
  probabilitas: number;
  prediksi: PredictionLabel;
}

export interface CountItem {
  name: string;
  count: number;
}

export interface HourlyCountItem {
  jam: number;
  label: string;
  total: number;
  transport: number;
  nonTransport: number;
}

export interface DailyCountItem {
  hari: number;
  label: string;
  total: number;
  transport: number;
  nonTransport: number;
}

export interface DateSeriesItem {
  tanggal: string;
  total: number;
  transport: number;
  nonTransport: number;
}

export interface ModeAccuracyItem {
  mode: OjolMode;
  total: number;
  tfAccuracy: number;
  rfAccuracy: number;
  lrAccuracy: number;
}

export interface DatasetSummary {
  totalRows: number;
  dateRange: { min: string; max: string };
  modeCounts: Record<OjolMode, number>;
  fromKecamatanCounts: CountItem[];
  toKecamatanCounts: CountItem[];
  topRoutes: CountItem[];
  hourlyCounts: HourlyCountItem[];
  dailyCounts: DailyCountItem[];
  dateSeries: DateSeriesItem[];
  coordStats: {
    validCount: number;
    unparseableCount: number;
    outOfBoundsCount: number;
  };
  cleaningStats: {
    totalRows: number;
    invalidOrderEndCount: number;
    unparseableCoordCount: number;
    outOfBoundsCoordCount: number;
    emptyToAlamatCount: number;
    antarKecamatanCount: number;
    transportCount: number;
    nonTransportCount: number;
  };
  modelAgreement: {
    agreeCount: number;
    disagreeCount: number;
    agreePct: number;
    voteDistribution: Record<0 | 1 | 2 | 3, number>;
  };
  fullDataAccuracy: {
    tf: number;
    rf: number;
    lr: number;
  };
  modeAccuracy: ModeAccuracyItem[];
}
