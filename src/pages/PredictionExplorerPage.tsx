import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/common/DataTable';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { ModeFilterBar } from '@/components/common/ModeFilterBar';
import { PageShell } from '@/components/common/PageShell';
import { ModeBadge, PredictionBadge } from '@/components/ui/ModeBadge';
import { useDashboardStore } from '@/stores/useDashboardStore';
import { useDataStore } from '@/stores/useDataStore';
import type { PredictionTransaction } from '@/types/ojol';

function PredictionExplorerContent() {
  const { predictions, summary } = useDataStore();
  const { modeFilter, setModeFilter, searchQuery } = useDashboardStore();
  const [agreeFilter, setAgreeFilter] = useState<'all' | 'agree' | 'disagree'>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return predictions.filter((row) => {
      if (modeFilter !== 'ALL' && row.mode !== modeFilter) return false;
      if (agreeFilter === 'agree' && row.agree !== 1) return false;
      if (agreeFilter === 'disagree' && row.agree !== 0) return false;
      if (!q) return true;
      return (
        String(row.id).includes(q) ||
        row.from_kecamatan.toLowerCase().includes(q) ||
        row.to_kecamatan.toLowerCase().includes(q) ||
        row.tanggal.includes(q)
      );
    });
  }, [predictions, modeFilter, agreeFilter, searchQuery]);

  const columns = useMemo<ColumnDef<PredictionTransaction, unknown>[]>(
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
        accessorKey: 'label_transport',
        header: 'Aktual',
        cell: ({ row }) => (
          <PredictionBadge
            label={row.original.label_transport === 1 ? 'TRANSPORT' : 'NON-TRANSPORT'}
          />
        ),
      },
      {
        accessorKey: 'p_tf',
        header: 'TensorFlow',
        cell: ({ row }) => (
          <div className="text-xs">
            <span className="font-mono text-slate-200">{(row.original.p_tf * 100).toFixed(1)}%</span>{' '}
            <span className="text-[11px] text-text-muted">({row.original.pred_tf === 'TRANSPORT' ? 'T' : 'NT'})</span>
          </div>
        ),
      },
      {
        accessorKey: 'p_rf',
        header: 'Random Forest',
        cell: ({ row }) => (
          <div className="text-xs">
            <span className="font-mono text-slate-200">{(row.original.p_rf * 100).toFixed(1)}%</span>{' '}
            <span className="text-[11px] text-text-muted">({row.original.pred_rf === 'TRANSPORT' ? 'T' : 'NT'})</span>
          </div>
        ),
      },
      {
        accessorKey: 'p_lr',
        header: 'Logistic Reg',
        cell: ({ row }) => (
          <div className="text-xs">
            <span className="font-mono text-slate-200">{(row.original.p_lr * 100).toFixed(1)}%</span>{' '}
            <span className="text-[11px] text-text-muted">({row.original.pred_lr === 'TRANSPORT' ? 'T' : 'NT'})</span>
          </div>
        ),
      },
      {
        accessorKey: 'votes',
        header: 'Suara',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold text-slate-100">
            {row.original.votes} / 3
          </span>
        ),
      },
      {
        accessorKey: 'agree',
        header: 'Status',
        cell: ({ row }) =>
          row.original.agree === 1 ? (
            <span className="inline-flex rounded-md border border-accent-success/35 bg-accent-success/15 px-2 py-0.5 text-xs font-semibold text-accent-success">
              Sepakat
            </span>
          ) : (
            <span className="inline-flex rounded-md border border-accent-amber/40 bg-accent-amber/15 px-2 py-0.5 text-xs font-semibold text-accent-amber">
              Berbeda
            </span>
          ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard label="Total Prediksi" value={summary.totalRows} note="ojol_clean_with_predictions.csv" accent="cyan" />
          <KpiCard
            label="Model Sepakat"
            value={summary.modelAgreement.agreeCount}
            note={`${summary.modelAgreement.agreePct.toFixed(1)}% baris`}
            accent="success"
            delay={0.05}
          />
          <KpiCard
            label="Model Berbeda Pendapat"
            value={summary.modelAgreement.disagreeCount}
            note="Disorot dengan aksen amber"
            accent="amber"
            delay={0.1}
          />
          <KpiCard
            label="Baris Terfilter"
            value={filtered.length}
            note="Sesuai mode & status sepakat"
            accent="blue"
            delay={0.15}
          />
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <ModeFilterBar value={modeFilter} onChange={setModeFilter} counts={summary?.modeCounts} />

        <div className="flex items-center gap-1.5 rounded-xl border border-border-subtle bg-white/[0.03] p-1">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'agree', label: 'Sepakat' },
              { id: 'disagree', label: 'Berbeda Pendapat' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAgreeFilter(opt.id)}
              className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                agreeFilter === opt.id
                  ? 'bg-accent-cyan/20 text-accent-cyan'
                  : 'text-text-secondary hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        pageSize={15}
        getRowClassName={(row) =>
          row.agree === 0 ? 'bg-accent-amber/[0.05] border-l-2 border-l-accent-amber' : ''
        }
      />
    </div>
  );
}

export default function PredictionExplorerPage() {
  return (
    <PageShell
      title="Prediction Explorer"
      subtitle="Jelajahi probabilitas tiap model per baris transaksi; baris berbeda pendapat disorot."
      badge="1.017 Prediksi"
    >
      <DatasetGuard>
        <PredictionExplorerContent />
      </DatasetGuard>
    </PageShell>
  );
}
