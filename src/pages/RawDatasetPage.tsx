import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Database, AlertTriangle } from 'lucide-react';
import { DataTable } from '@/components/common/DataTable';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { ModeFilterBar } from '@/components/common/ModeFilterBar';
import { PageShell } from '@/components/common/PageShell';
import { ModeBadge } from '@/components/ui/ModeBadge';
import { useDashboardStore } from '@/stores/useDashboardStore';
import { useDataStore } from '@/stores/useDataStore';
import type { RawTransaction } from '@/types/ojol';

function RawDatasetContent() {
  const { raw, summary } = useDataStore();
  const { modeFilter, setModeFilter, searchQuery } = useDashboardStore();

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return raw.filter((row) => {
      if (modeFilter !== 'ALL' && row.mode.trim().toUpperCase() !== modeFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(row.id).includes(q) ||
        row.from_alamat.toLowerCase().includes(q) ||
        row.to_alamat.toLowerCase().includes(q) ||
        row.from_kecamatan.toLowerCase().includes(q) ||
        row.to_kecamatan.toLowerCase().includes(q) ||
        row.date.toLowerCase().includes(q)
      );
    });
  }, [raw, modeFilter, searchQuery]);

  const columns = useMemo<ColumnDef<RawTransaction, unknown>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'ID',
        cell: ({ row }) => <span className="font-mono text-xs text-accent-cyan">#{row.original.id}</span>,
      },
      {
        accessorKey: 'date',
        header: 'Date (Mentah)',
        cell: ({ row }) => {
          const val = row.original.date;
          const isBad = val.includes('1900/01/00');
          return (
            <span className={`font-mono text-xs ${isBad ? 'text-accent-danger font-semibold' : 'text-slate-300'}`}>
              {val}
            </span>
          );
        },
      },
      {
        accessorKey: 'mode',
        header: 'Mode',
        cell: ({ row }) => <ModeBadge mode={row.original.mode} />,
      },
      {
        accessorKey: 'from_kecamatan',
        header: 'Kecamatan Asal',
        cell: ({ row }) => <span className="text-xs">{row.original.from_kecamatan}</span>,
      },
      {
        accessorKey: 'from_latlng',
        header: 'from_latlng (Koma Desimal)',
        cell: ({ row }) => {
          const val = row.original.from_latlng;
          return (
            <span className="font-mono text-xs text-text-secondary">
              {val || <em className="text-accent-amber">kosong</em>}
            </span>
          );
        },
      },
      {
        accessorKey: 'to_kecamatan',
        header: 'Kecamatan Tujuan',
        cell: ({ row }) => <span className="text-xs">{row.original.to_kecamatan}</span>,
      },
      {
        accessorKey: 'to_alamat',
        header: 'Alamat Tujuan',
        cell: ({ row }) => {
          const val = row.original.to_alamat.trim();
          return val ? (
            <span className="block max-w-[240px] truncate text-xs text-text-secondary" title={val}>
              {val}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-accent-amber">
              <AlertTriangle className="h-3 w-3" /> Kosong
            </span>
          );
        },
      },
    ],
    []
  );

  return (
    <div className="space-y-6">
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            label="Total Baris Mentah"
            value={summary.totalRows}
            note="10 kolom asli CSV"
            accent="cyan"
          />
          <KpiCard
            label="Koordinat Gagal Parse"
            value={summary.cleaningStats.unparseableCoordCount}
            note="Format tidak valid / kosong"
            accent="amber"
            delay={0.05}
          />
          <KpiCard
            label="Di Luar Pontianak"
            value={summary.cleaningStats.outOfBoundsCoordCount}
            note="Lat < -0,1 atau Lng < 109,25"
            accent="blue"
            delay={0.1}
          />
          <KpiCard
            label="Alamat Tujuan Kosong"
            value={summary.cleaningStats.emptyToAlamatCount}
            note="Diisi TIDAK DIKETAHUI saat clean"
            accent="teal"
            delay={0.15}
          />
        </div>
      )}

      <div className="glass-panel rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-text-secondary">
          <Database className="h-4 w-4 text-accent-cyan" />
          <span>
            Sumber: <code className="text-slate-200">dummy-transaksi-ojol-need-clean-selected-columns.csv</code>
          </span>
        </div>
        <ModeFilterBar
          value={modeFilter}
          onChange={setModeFilter}
          counts={summary?.modeCounts}
        />
      </div>

      <DataTable data={filtered} columns={columns} pageSize={15} />
    </div>
  );
}

export default function RawDatasetPage() {
  return (
    <PageShell
      title="Raw Dataset"
      subtitle="Data transaksi ojol Pontianak sebelum pembersihan (1.017 baris, 10 kolom asli)."
      badge="Data Mentah"
    >
      <DatasetGuard>
        <RawDatasetContent />
      </DatasetGuard>
    </PageShell>
  );
}
