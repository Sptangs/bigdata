import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeDatasetSummary } from '@/lib/aggregations';
import {
  parseCleanCsv,
  parseModelEvaluationsCsv,
  parseModelPredictionCsv,
  parsePredictionsCsv,
  parseRawCsv,
} from '@/lib/csvLoader';

const dataDir = path.resolve(process.cwd(), 'public/data');

function readCsv(name: string): string {
  return fs.readFileSync(path.join(dataDir, name), 'utf-8');
}

describe('OjolIQ CSV Loader & Aggregations (PRD Section 4)', () => {
  const raw = parseRawCsv(readCsv('dummy-transaksi-ojol-need-clean-selected-columns.csv'));
  const clean = parseCleanCsv(readCsv('ojol_clean.csv'));
  const predictions = parsePredictionsCsv(readCsv('ojol_clean_with_predictions.csv'));
  const evaluations = parseModelEvaluationsCsv(readCsv('evaluasi_perbandingan_model.csv'));
  const summary = computeDatasetSummary(raw, clean, predictions);

  it('memuat 1.017 baris pada raw, clean, dan predictions', () => {
    expect(raw).toHaveLength(1017);
    expect(clean).toHaveLength(1017);
    expect(predictions).toHaveLength(1017);
    expect(summary.totalRows).toBe(1017);
  });

  it('memiliki rentang tanggal 2018-09-10 s/d 2019-03-09', () => {
    expect(summary.dateRange.min).toBe('2018-09-10');
    expect(summary.dateRange.max).toBe('2019-03-09');
  });

  it('menghitung jumlah per mode sesuai PRD: BIKE 325, FOOD 265, CAR 242, SHOP 185', () => {
    expect(summary.modeCounts).toEqual({
      BIKE: 325,
      FOOD: 265,
      CAR: 242,
      SHOP: 185,
    });
  });

  it('memiliki 6 kecamatan Pontianak dengan Pontianak Kota terbanyak (284)', () => {
    expect(summary.fromKecamatanCounts).toHaveLength(6);
    expect(summary.fromKecamatanCounts[0]).toEqual({
      name: 'PONTIANAK KOTA',
      count: 284,
    });
  });

  it('menghitung anomali cleaning: 58 unparseable, 12 luar Pontianak, 947 valid, 1 order_end kosong, 3 to_alamat kosong', () => {
    expect(summary.coordStats).toEqual({
      validCount: 947,
      unparseableCount: 58,
      outOfBoundsCount: 12,
    });
    expect(summary.cleaningStats.invalidOrderEndCount).toBe(1);
    expect(summary.cleaningStats.emptyToAlamatCount).toBe(3);
  });

  it('label_transport konsisten dengan mode BIKE/CAR', () => {
    for (const row of clean) {
      const expected = row.mode === 'BIKE' || row.mode === 'CAR' ? 1 : 0;
      expect(row.label_transport).toBe(expected);
    }
  });

  it('memuat metrik evaluasi test sesuai PRD', () => {
    expect(evaluations).toHaveLength(3);
    expect(evaluations[0]).toMatchObject({
      model: 'TensorFlow (Sequential NN)',
      akurasi_test: 0.6029,
      roc_auc_test: 0.6211,
    });
    expect(evaluations[1]).toMatchObject({
      model: 'Random Forest (100 Trees)',
      akurasi_test: 0.6029,
      roc_auc_test: 0.6084,
    });
    expect(evaluations[2]).toMatchObject({
      model: 'Regression (Logistic Regression)',
      akurasi_test: 0.5882,
      roc_auc_test: 0.5975,
      rmse: 0.4885,
      r2: 0.0322,
    });
  });

  it('menghitung kesepakatan model: agree = 566 dan sebaran suara 0:177, 1:181, 2:270, 3:389', () => {
    expect(summary.modelAgreement.agreeCount).toBe(566);
    expect(summary.modelAgreement.voteDistribution).toEqual({
      0: 177,
      1: 181,
      2: 270,
      3: 389,
    });
  });

  it('menghitung akurasi seluruh data: RF ~88.8%, TF ~61.4%, LR ~58.1%', () => {
    expect(summary.fullDataAccuracy.rf * 100).toBeCloseTo(88.8, 0);
    expect(summary.fullDataAccuracy.tf * 100).toBeCloseTo(61.4, 0);
    expect(summary.fullDataAccuracy.lr * 100).toBeCloseTo(58.1, 0);
  });

  it('memuat 1.017 baris pada masing-masing CSV hasil prediksi model', () => {
    const tf = parseModelPredictionCsv(readCsv('hasil_prediksi_tensorflow_spark.csv'), 'tf');
    const rf = parseModelPredictionCsv(readCsv('hasil_prediksi_random_forest.csv'), 'rf');
    const lr = parseModelPredictionCsv(readCsv('hasil_prediksi_regression.csv'), 'lr');
    expect(tf).toHaveLength(1017);
    expect(rf).toHaveLength(1017);
    expect(lr).toHaveLength(1017);
  });
});
