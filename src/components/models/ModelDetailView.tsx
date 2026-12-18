import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useReducedMotion } from 'framer-motion';
import { AlertTriangle, Info } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DataTable } from '@/components/common/DataTable';
import { KpiCard } from '@/components/common/KpiCard';
import { ModeFilterBar } from '@/components/common/ModeFilterBar';
import { ModeBadge, PredictionBadge } from '@/components/ui/ModeBadge';
import { buildProbabilityHistogram } from '@/lib/aggregations';
import { useDashboardStore } from '@/stores/useDashboardStore';
import type { ModelEvaluation, ModelPredictionRow } from '@/types/ojol';

interface ModelDetailViewProps {
  modelName: string;
  accentColor: string;
  rows: ModelPredictionRow[];
  evaluation?: ModelEvaluation;
  fullDataAccuracy: number;
  overfittingWarning?: string;
  showRegressionMetrics?: boolean;
}

export function ModelDetailView({
  modelName,
  accentColor,
  rows,
  evaluation,
  fullDataAccuracy,
  overfittingWarning,
  showRegressionMetrics = false,
}: ModelDetailViewProps) {
  const { modeFilter, setModeFilter, searchQuery } = useDashboardStore();
  const prefersReducedMotion = useReducedMotion();
  const animDuration = prefersReducedMotion ? 0 : 800;

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rows.filter((r) => {
      if (modeFilter !== 'ALL' && r.mode !== modeFilter) return false;
      if (!q) return true;
      return (
        String(r.id).includes(q) ||
        r.from_kecamatan.toLowerCase().includes(q) ||
        r.to_kecamatan.toLowerCase().includes(q) ||
        r.prediksi.toLowerCase().includes(q)
      );
    });
  }, [rows, modeFilter, searchQuery]);

  const histogram = useMemo(
    () => buildProbabilityHistogram(filtered.map((r) => r.probabilitas), 10),
    [filtered]
  );

  const transportPredCount = useMemo(
    () => filtered.filter((r) => r.prediksi === 'TRANSPORT').length,
    [filtered]
  );

  const columns = useMemo<ColumnDef<ModelPredictionRow, unknown>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => <span className="font-mono text-xs text-accent-cyan">#{row.original.id}</span>,
      },
      {
        accessorKey: 'mode',
        header: 'Mode',
        cell: ({ row }) => <ModeBadge mode={row.original.mode} />,
      },
      {
        accessorKey: 'from_kecamatan',
        header: 'Rute Kecamatan',
        cell: ({ row }) => (
          <span className="text-xs">
            {row.original.from_kecamatan} <span className="text-accent-cyan">→</span>{' '}
            {row.original.to_kecamatan}
          </span>
        ),
      },
      {
        accessorKey: 'jam_order',
        header: 'Jam',
        cell: ({ row }) => (
          <span className="font-mono text-xs">{String(row.original.jam_order).padStart(2, '0')}:00</span>
        ),
      },
      {
        accessorKey: 'probabilitas',
        header: 'Probabilitas TRANSPORT',
        cell: ({ row }) => {
          const pct = row.original.probabilitas * 100;
          return (
            <div className="flex items-center gap-2 min-w-[130px]">
              <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${Math.min(100, Math.max(0, pct))}%`, backgroundColor: accentColor }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums">{pct.toFixed(1)}%</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'prediksi',
        header: 'Prediksi',
        cell: ({ row }) => <PredictionBadge label={row.original.prediksi} />,
      },
    ],
    [accentColor]
  );

  return (
    <div className="space-y-6">
      {overfittingWarning && (
        <div
          role="alert"
          className="glass-panel rounded-2xl border-accent-amber/45 bg-accent-amber/10 p-4 flex items-start gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-accent-amber shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
            <strong className="text-accent-amber">Catatan Overfitting:</strong> {overfittingWarning}
          </div>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Akurasi Test"
          value={(evaluation?.akurasi_test ?? 0) * 100}
          suffix="%"
          decimals={2}
          note={`Evaluasi data uji (${modelName})`}
          accent="cyan"
        />
        <KpiCard
          label="ROC-AUC Test"
          value={evaluation?.roc_auc_test ?? 0}
          decimals={4}
          note="Keterbatasan AUC (~0,60–0,62)"
          accent="blue"
          delay={0.05}
        />
        <KpiCard
          label="Akurasi Seluruh Data"
          value={fullDataAccuracy * 100}
          suffix="%"
          decimals={1}
          note="Mencakup data latih (1.017 baris)"
          accent={overfittingWarning ? 'amber' : 'teal'}
          delay={0.1}
        />
        {showRegressionMetrics && evaluation?.rmse != null && evaluation?.r2 != null ? (
          <KpiCard
            label="RMSE / R²"
            value={evaluation.rmse}
            decimals={4}
            note={`R² = ${evaluation.r2.toFixed(4)}`}
            accent="teal"
            delay={0.15}
          />
        ) : (
          <KpiCard
            label="Prediksi TRANSPORT"
            value={transportPredCount}
            note={`Dari ${filtered.length.toLocaleString('id-ID')} baris terfilter`}
            accent="success"
            delay={0.15}
          />
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Distribusi Probabilitas TRANSPORT ({modelName})
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Ambang batas klasifikasi 0,50 (≥ 0,50 → TRANSPORT, &lt; 0,50 → NON-TRANSPORT).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={histogram}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="range" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1425',
                    border: '1px solid rgba(34,211,238,0.35)',
                    borderRadius: '12px',
                    color: '#F1F5F9',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Jumlah Baris" radius={[6, 6, 0, 0]} animationDuration={animDuration}>
                  {histogram.map((bin) => (
                    <Cell
                      key={bin.range}
                      fill={bin.midpoint >= 0.5 ? accentColor : '#F59E0B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Ringkasan & Catatan Model
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs text-text-secondary">
              <li className="flex items-start gap-2">
                <Info className="h-4 w-4 text-accent-cyan shrink-0 mt-0.5" />
                <span>
                  Target klasifikasi <strong className="text-slate-200">TRANSPORT</strong> pada data
                  konsisten dengan mode BIKE/CAR.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Info className="h-4 w-4 text-accent-blue shrink-0 mt-0.5" />
                <span>
                  Nilai ROC-AUC test di kisaran <strong className="text-slate-200">0,60–0,62</strong>{' '}
                  menunjukkan fitur waktu &amp; kecamatan saja memiliki daya pisah moderat.
                </span>
              </li>
              {showRegressionMetrics && evaluation?.rmse != null && evaluation?.r2 != null && (
                <li className="flex items-start gap-2">
                  <Info className="h-4 w-4 text-accent-teal shrink-0 mt-0.5" />
                  <span>
                    Metrik regresi: <strong className="text-slate-200">RMSE {evaluation.rmse.toFixed(4)}</strong>,{' '}
                    <strong className="text-slate-200">R² {evaluation.r2.toFixed(4)}</strong>.
                  </span>
                </li>
              )}
            </ul>
          </div>

          <div className="rounded-xl border border-border-subtle bg-white/[0.03] p-3 text-xs">
            <p className="text-text-secondary">Proporsi Prediksi (Filter Aktif)</p>
            <p className="mt-1 font-display text-sm font-semibold text-slate-100">
              TRANSPORT: {transportPredCount} • NON-TRANSPORT: {filtered.length - transportPredCount}
            </p>
          </div>
        </section>
      </div>

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs text-text-secondary">Filter Mode Transaksi:</span>
        <ModeFilterBar value={modeFilter} onChange={setModeFilter} />
      </div>

      <DataTable data={filtered} columns={columns} pageSize={15} />
    </div>
  );
}
