import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Download, CheckCircle2 } from 'lucide-react';
import { DataTable } from '@/components/common/DataTable';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { ModeFilterBar } from '@/components/common/ModeFilterBar';
import { PageShell } from '@/components/common/PageShell';
import { ModeBadge, PredictionBadge } from '@/components/ui/ModeBadge';
import { isValidPontianakCoord } from '@/lib/csvLoader';
import { downloadCsv } from '@/lib/exportUtils';
import { useDashboardStore } from '@/stores/useDashboardStore';
import { useDataStore } from '@/stores/useDataStore';
import type { CleanTransaction } from '@/types/ojol';

function ProcessedDatasetContent() {
  const { clean, summary } = useDataStore();
  const { modeFilter, setModeFilter, searchQuery } = useDashboardStore();
  const [onlyAntarKecamatan, setOnlyAntarKecamatan] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clean.filter((row) => {
      if (modeFilter !== 'ALL' && row.mode !== modeFilter) return false;
      if (onlyAntarKecamatan && row.antar_kecamatan !== 1) return false;
      if (!q) return true;
      return (
        String(row.id).includes(q) ||
        row.tanggal.includes(q) ||
        row.from_kecamatan.toLowerCase().includes(q) ||
        row.to_kecamatan.toLowerCase().includes(q) ||
        row.from_alamat.toLowerCase().includes(q) ||
        row.to_alamat.toLowerCase().includes(q)
      );
    });
  }, [clean, modeFilter, onlyAntarKecamatan, searchQuery]);

  const columns = useMemo<ColumnDef<CleanTransaction, unknown>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => <span className="font-mono text-xs text-accent-cyan">#{row.original.id}</span>,
      },
      {
        accessorKey: 'tanggal',
        header: 'Tanggal',
        cell: ({ row }) => <span className="font-mono text-xs">{row.original.tanggal}</span>,
      },
      {
        accessorKey: 'mode',
        header: 'Mode',
        cell: ({ row }) => <ModeBadge mode={row.original.mode} />,
      },
      {
        accessorKey: 'jam_order',
        header: 'Jam',
        cell: ({ row }) => (
          <span className="font-mono text-xs">{String(row.original.jam_order).padStart(2, '0')}:00</span>
        ),
      },
      {
        accessorKey: 'durasi_menit',
        header: 'Durasi',
        cell: ({ row }) => (
          <span className="font-mono text-xs">
            {row.original.durasi_menit !== null ? `${row.original.durasi_menit} mnt` : '—'}
          </span>
        ),
      },
      {
        accessorKey: 'from_kecamatan',
        header: 'Asal → Tujuan',
        cell: ({ row }) => (
          <span className="text-xs">
            {row.original.from_kecamatan} <span className="text-accent-cyan">→</span>{' '}
            {row.original.to_kecamatan}
          </span>
        ),
      },
      {
        accessorKey: 'from_lat',
        header: 'Koordinat',
        cell: ({ row }) => {
          const { from_lat, from_lng } = row.original;
          if (from_lat === null || from_lng === null) {
            return <span className="text-xs text-text-muted">Tidak ada</span>;
          }
          const valid = isValidPontianakCoord(from_lat, from_lng);
          return (
            <span className={`font-mono text-xs ${valid ? 'text-slate-300' : 'text-accent-amber'}`}>
              {from_lat.toFixed(4)}, {from_lng.toFixed(4)}
            </span>
          );
        },
      },
      {
        accessorKey: 'label_transport',
        header: 'Target Kelas',
        cell: ({ row }) => (
          <PredictionBadge
            label={row.original.label_transport === 1 ? 'TRANSPORT' : 'NON-TRANSPORT'}
          />
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total Baris Bersih"
            value={summary.totalRows}
            note="0 baris dibuang (18 kolom)"
            accent="success"
          />
          <KpiCard
            label="Kelas TRANSPORT"
            value={summary.cleaningStats.transportCount}
            note="BIKE (325) + CAR (242)"
            accent="cyan"
            delay={0.05}
          />
          <KpiCard
            label="Kelas NON-TRANSPORT"
            value={summary.cleaningStats.nonTransportCount}
            note="FOOD (265) + SHOP (185)"
            accent="amber"
            delay={0.1}
          />
          <KpiCard
            label="Lintas Kecamatan"
            value={summary.cleaningStats.antarKecamatanCount}
            note="antar_kecamatan = 1"
            accent="blue"
            delay={0.15}
          />
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <ModeFilterBar
            value={modeFilter}
            onChange={setModeFilter}
            counts={summary?.modeCounts}
          />
          <button
            type="button"
            onClick={() => setOnlyAntarKecamatan((v) => !v)}
            aria-pressed={onlyAntarKecamatan}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              onlyAntarKecamatan
                ? 'border-accent-blue/60 bg-accent-blue/15 text-accent-blue'
                : 'border-border-subtle bg-white/[0.04] text-text-secondary hover:text-slate-100'
            }`}
          >
            Hanya Lintas Kecamatan
          </button>
        </div>

        <button
          type="button"
          onClick={() => downloadCsv(filtered, 'ojol_clean_filtered.csv')}
          className="inline-flex items-center gap-2 rounded-xl border border-accent-cyan/40 bg-accent-cyan/15 px-3.5 py-2 text-xs font-semibold text-accent-cyan hover:bg-accent-cyan/25 transition-colors"
        >
          <Download className="h-3.5 w-3.5" />
          Unduh CSV ({filtered.length.toLocaleString('id-ID')} baris)
        </button>
      </div>

      <div className="flex items-center gap-2 text-xs text-text-secondary px-1">
        <CheckCircle2 className="h-3.5 w-3.5 text-accent-success" />
        <span>
          Kesimpulan label: <strong className="text-slate-200">TRANSPORT (label_transport = 1)</strong>{' '}
          konsisten dengan mode BIKE dan CAR; <strong className="text-slate-200">NON-TRANSPORT (0)</strong>{' '}
          untuk FOOD dan SHOP.
        </span>
      </div>

      <DataTable data={filtered} columns={columns} pageSize={15} />
    </div>
  );
}

export default function ProcessedDatasetPage() {
  return (
    <PageShell
      title="Processed Dataset"
      subtitle="Dataset bersih hasil feature engineering (1.017 baris, 18 kolom siap pemodelan)."
      badge="Data Bersih"
    >
      <DatasetGuard>
        <ProcessedDatasetContent />
      </DatasetGuard>
    </PageShell>
  );
}
