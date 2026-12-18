import Papa from 'papaparse';
import { z } from 'zod';
import type {
  CleanTransaction,
  ModelEvaluation,
  ModelPredictionRow,
  OjolMode,
  PredictionLabel,
  PredictionTransaction,
  RawTransaction,
} from '@/types/ojol';

const nullableNumber = z.preprocess((val) => {
  if (val === '' || val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
}, z.number().nullable());

const requiredNumber = z.preprocess((val) => Number(val), z.number().finite());
const binaryFlag = z.preprocess((val) => (Number(val) === 1 ? 1 : 0), z.union([z.literal(0), z.literal(1)]));
const modeSchema = z.enum(['BIKE', 'FOOD', 'CAR', 'SHOP']);
const predictionLabelSchema = z.enum(['TRANSPORT', 'NON-TRANSPORT']);

const rawTransactionSchema = z.object({
  id: requiredNumber,
  date: z.string().default(''),
  mode: z.string().default(''),
  from_alamat: z.string().default(''),
  from_kelurahan: z.string().default(''),
  from_kecamatan: z.string().default(''),
  from_latlng: z.string().default(''),
  to_alamat: z.string().default(''),
  to_kelurahan: z.string().default(''),
  to_kecamatan: z.string().default(''),
});

const cleanTransactionSchema = z.object({
  id: requiredNumber,
  tanggal: z.string(),
  order_start: z.string(),
  order_end: z.string().default(''),
  durasi_menit: nullableNumber,
  mode: modeSchema,
  jam_order: requiredNumber,
  hari_order: requiredNumber,
  from_alamat: z.string().default(''),
  from_kelurahan: z.string().default(''),
  from_kecamatan: z.string().default(''),
  from_lat: nullableNumber,
  from_lng: nullableNumber,
  to_alamat: z.string().default(''),
  to_kelurahan: z.string().default(''),
  to_kecamatan: z.string().default(''),
  antar_kecamatan: binaryFlag,
  label_transport: binaryFlag,
});

const predictionTransactionSchema = z.object({
  id: requiredNumber,
  tanggal: z.string(),
  durasi_menit: nullableNumber,
  mode: modeSchema,
  jam_order: requiredNumber,
  hari_order: requiredNumber,
  from_alamat: z.string().default(''),
  from_kelurahan: z.string().default(''),
  from_kecamatan: z.string().default(''),
  from_lat: nullableNumber,
  from_lng: nullableNumber,
  to_alamat: z.string().default(''),
  to_kelurahan: z.string().default(''),
  to_kecamatan: z.string().default(''),
  antar_kecamatan: binaryFlag,
  label_transport: binaryFlag,
  p_tf: requiredNumber,
  pred_tf: predictionLabelSchema,
  p_rf: requiredNumber,
  pred_rf: predictionLabelSchema,
  p_lr: requiredNumber,
  pred_lr: predictionLabelSchema,
  t_tf: binaryFlag,
  t_rf: binaryFlag,
  t_lr: binaryFlag,
  votes: z.preprocess((v) => Number(v), z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])),
  agree: binaryFlag,
});

const modelEvaluationSchema = z.object({
  model: z.string(),
  akurasi_test: requiredNumber,
  roc_auc_test: requiredNumber,
  rmse: nullableNumber,
  r2: nullableNumber,
});

function parseCsvRows(csvText: string): Record<string, string>[] {
  const result = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: true,
  });
  return result.data;
}

export function isValidPontianakCoord(lat: number | null, lng: number | null): boolean {
  if (lat === null || lng === null) return false;
  return lat >= -0.1 && lng >= 109.25;
}

export function parseRawCsv(csvText: string): RawTransaction[] {
  return parseCsvRows(csvText).map((row) => rawTransactionSchema.parse(row));
}

export function parseCleanCsv(csvText: string): CleanTransaction[] {
  return parseCsvRows(csvText).map((row) => cleanTransactionSchema.parse(row));
}

export function parsePredictionsCsv(csvText: string): PredictionTransaction[] {
  return parseCsvRows(csvText).map((row) => predictionTransactionSchema.parse(row));
}

export function parseModelEvaluationsCsv(csvText: string): ModelEvaluation[] {
  return parseCsvRows(csvText).map((row) => modelEvaluationSchema.parse(row));
}

export function parseModelPredictionCsv(
  csvText: string,
  variant: 'tf' | 'rf' | 'lr'
): ModelPredictionRow[] {
  const probCol =
    variant === 'tf'
      ? 'prob_transport'
      : variant === 'rf'
        ? 'prob_transport_rf'
        : 'prob_transport_reg';
  const predCol =
    variant === 'tf' ? 'prediksi' : variant === 'rf' ? 'prediksi_rf' : 'prediksi_reg';

  return parseCsvRows(csvText).map((row) => ({
    id: Number(row.id),
    mode: modeSchema.parse(row.mode) as OjolMode,
    from_kecamatan: row.from_kecamatan ?? '',
    to_kecamatan: row.to_kecamatan ?? '',
    jam_order: Number(row.jam_order),
    hari_order: Number(row.hari_order),
    probabilitas: Number(row[probCol]),
    prediksi: predictionLabelSchema.parse(row[predCol]) as PredictionLabel,
  }));
}

async function fetchCsvText(path: string): Promise<string> {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`Gagal memuat ${path} (HTTP ${res.status})`);
  }
  return res.text();
}

export interface AllDatasets {
  raw: RawTransaction[];
  clean: CleanTransaction[];
  predictions: PredictionTransaction[];
  evaluations: ModelEvaluation[];
  tfPredictions: ModelPredictionRow[];
  rfPredictions: ModelPredictionRow[];
  lrPredictions: ModelPredictionRow[];
}

export async function loadAllDatasets(): Promise<AllDatasets> {
  const [
    rawText,
    cleanText,
    predsText,
    evalText,
    tfText,
    rfText,
    lrText,
  ] = await Promise.all([
    fetchCsvText('/data/dummy-transaksi-ojol-need-clean-selected-columns.csv'),
    fetchCsvText('/data/ojol_clean.csv'),
    fetchCsvText('/data/ojol_clean_with_predictions.csv'),
    fetchCsvText('/data/evaluasi_perbandingan_model.csv'),
    fetchCsvText('/data/hasil_prediksi_tensorflow_spark.csv'),
    fetchCsvText('/data/hasil_prediksi_random_forest.csv'),
    fetchCsvText('/data/hasil_prediksi_regression.csv'),
  ]);

  return {
    raw: parseRawCsv(rawText),
    clean: parseCleanCsv(cleanText),
    predictions: parsePredictionsCsv(predsText),
    evaluations: parseModelEvaluationsCsv(evalText),
    tfPredictions: parseModelPredictionCsv(tfText, 'tf'),
    rfPredictions: parseModelPredictionCsv(rfText, 'rf'),
    lrPredictions: parseModelPredictionCsv(lrText, 'lr'),
  };
}
