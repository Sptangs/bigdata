import { isValidPontianakCoord } from '@/lib/csvLoader';
import type {
  CleanTransaction,
  CountItem,
  DailyCountItem,
  DatasetSummary,
  DateSeriesItem,
  HourlyCountItem,
  ModeAccuracyItem,
  OjolMode,
  PredictionTransaction,
  RawTransaction,
} from '@/types/ojol';

const DAY_LABELS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MODES: OjolMode[] = ['BIKE', 'FOOD', 'CAR', 'SHOP'];

function toSortedCounts(map: Map<string, number>): CountItem[] {
  return Array.from(map.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export function computeDatasetSummary(
  raw: RawTransaction[],
  clean: CleanTransaction[],
  predictions: PredictionTransaction[]
): DatasetSummary {
  const modeCounts: Record<OjolMode, number> = { BIKE: 0, FOOD: 0, CAR: 0, SHOP: 0 };
  const fromKecMap = new Map<string, number>();
  const toKecMap = new Map<string, number>();
  const routeMap = new Map<string, number>();
  const dateMap = new Map<string, { total: number; transport: number; nonTransport: number }>();

  const hourly: HourlyCountItem[] = Array.from({ length: 24 }, (_, jam) => ({
    jam,
    label: `${String(jam).padStart(2, '0')}:00`,
    total: 0,
    transport: 0,
    nonTransport: 0,
  }));

  const daily: DailyCountItem[] = DAY_LABELS.map((label, hari) => ({
    hari,
    label,
    total: 0,
    transport: 0,
    nonTransport: 0,
  }));

  let minDate = '';
  let maxDate = '';
  let validCount = 0;
  let unparseableCount = 0;
  let outOfBoundsCount = 0;
  let invalidOrderEndCount = 0;
  let antarKecamatanCount = 0;
  let transportCount = 0;
  let nonTransportCount = 0;

  for (const row of clean) {
    modeCounts[row.mode] += 1;

    if (!minDate || row.tanggal < minDate) minDate = row.tanggal;
    if (!maxDate || row.tanggal > maxDate) maxDate = row.tanggal;

    fromKecMap.set(row.from_kecamatan, (fromKecMap.get(row.from_kecamatan) ?? 0) + 1);
    toKecMap.set(row.to_kecamatan, (toKecMap.get(row.to_kecamatan) ?? 0) + 1);
    const routeKey = `${row.from_kecamatan} → ${row.to_kecamatan}`;
    routeMap.set(routeKey, (routeMap.get(routeKey) ?? 0) + 1);

    if (row.from_lat === null || row.from_lng === null) {
      unparseableCount += 1;
    } else if (!isValidPontianakCoord(row.from_lat, row.from_lng)) {
      outOfBoundsCount += 1;
    } else {
      validCount += 1;
    }

    if (!row.order_end) invalidOrderEndCount += 1;
    if (row.antar_kecamatan === 1) antarKecamatanCount += 1;

    const isTransport = row.label_transport === 1;
    if (isTransport) transportCount += 1;
    else nonTransportCount += 1;

    if (row.jam_order >= 0 && row.jam_order < 24) {
      hourly[row.jam_order].total += 1;
      if (isTransport) hourly[row.jam_order].transport += 1;
      else hourly[row.jam_order].nonTransport += 1;
    }

    if (row.hari_order >= 0 && row.hari_order < 7) {
      daily[row.hari_order].total += 1;
      if (isTransport) daily[row.hari_order].transport += 1;
      else daily[row.hari_order].nonTransport += 1;
    }

    const dEntry = dateMap.get(row.tanggal) ?? { total: 0, transport: 0, nonTransport: 0 };
    dEntry.total += 1;
    if (isTransport) dEntry.transport += 1;
    else dEntry.nonTransport += 1;
    dateMap.set(row.tanggal, dEntry);
  }

  let emptyToAlamatCount = 0;
  for (const row of raw) {
    if (!row.to_alamat.trim()) emptyToAlamatCount += 1;
  }

  const dateSeries: DateSeriesItem[] = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([tanggal, v]) => ({ tanggal, ...v }));

  let agreeCount = 0;
  const voteDistribution: Record<0 | 1 | 2 | 3, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };
  let tfCorrect = 0;
  let rfCorrect = 0;
  let lrCorrect = 0;

  const modeStats: Record<
    OjolMode,
    { total: number; tfOk: number; rfOk: number; lrOk: number }
  > = {
    BIKE: { total: 0, tfOk: 0, rfOk: 0, lrOk: 0 },
    FOOD: { total: 0, tfOk: 0, rfOk: 0, lrOk: 0 },
    CAR: { total: 0, tfOk: 0, rfOk: 0, lrOk: 0 },
    SHOP: { total: 0, tfOk: 0, rfOk: 0, lrOk: 0 },
  };

  for (const p of predictions) {
    if (p.agree === 1) agreeCount += 1;
    voteDistribution[p.votes] += 1;

    const tfMatch = p.t_tf === p.label_transport;
    const rfMatch = p.t_rf === p.label_transport;
    const lrMatch = p.t_lr === p.label_transport;

    if (tfMatch) tfCorrect += 1;
    if (rfMatch) rfCorrect += 1;
    if (lrMatch) lrCorrect += 1;

    const m = modeStats[p.mode];
    m.total += 1;
    if (tfMatch) m.tfOk += 1;
    if (rfMatch) m.rfOk += 1;
    if (lrMatch) m.lrOk += 1;
  }

  const predTotal = predictions.length || 1;
  const modeAccuracy: ModeAccuracyItem[] = MODES.map((mode) => {
    const s = modeStats[mode];
    const denom = s.total || 1;
    return {
      mode,
      total: s.total,
      tfAccuracy: s.tfOk / denom,
      rfAccuracy: s.rfOk / denom,
      lrAccuracy: s.lrOk / denom,
    };
  });

  return {
    totalRows: clean.length,
    dateRange: { min: minDate, max: maxDate },
    modeCounts,
    fromKecamatanCounts: toSortedCounts(fromKecMap),
    toKecamatanCounts: toSortedCounts(toKecMap),
    topRoutes: toSortedCounts(routeMap).slice(0, 12),
    hourlyCounts: hourly,
    dailyCounts: daily,
    dateSeries,
    coordStats: {
      validCount,
      unparseableCount,
      outOfBoundsCount,
    },
    cleaningStats: {
      totalRows: clean.length,
      invalidOrderEndCount,
      unparseableCoordCount: unparseableCount,
      outOfBoundsCoordCount: outOfBoundsCount,
      emptyToAlamatCount,
      antarKecamatanCount,
      transportCount,
      nonTransportCount,
    },
    modelAgreement: {
      agreeCount,
      disagreeCount: predictions.length - agreeCount,
      agreePct: (agreeCount / predTotal) * 100,
      voteDistribution,
    },
    fullDataAccuracy: {
      tf: tfCorrect / predTotal,
      rf: rfCorrect / predTotal,
      lr: lrCorrect / predTotal,
    },
    modeAccuracy,
  };
}

export function buildProbabilityHistogram(
  probs: number[],
  bins = 10
): { range: string; count: number; midpoint: number }[] {
  const counts = Array.from({ length: bins }, () => 0);
  for (const p of probs) {
    const idx = Math.min(bins - 1, Math.max(0, Math.floor(p * bins)));
    counts[idx] += 1;
  }
  return counts.map((count, i) => {
    const start = (i / bins).toFixed(1);
    const end = ((i + 1) / bins).toFixed(1);
    return {
      range: `${start}–${end}`,
      count,
      midpoint: (i + 0.5) / bins,
    };
  });
}
