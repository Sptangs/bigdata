import { useReducedMotion } from 'framer-motion';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { PageShell } from '@/components/common/PageShell';
import { useDataStore } from '@/stores/useDataStore';

const MODE_COLORS: Record<string, string> = {
  BIKE: '#22D3EE',
  FOOD: '#F59E0B',
  CAR: '#3B82F6',
  SHOP: '#14B8A6',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#0D1425',
  border: '1px solid rgba(34, 211, 238, 0.35)',
  borderRadius: '12px',
  color: '#F1F5F9',
  fontSize: '12px',
};

function DataAnalysisContent() {
  const { summary } = useDataStore();
  const prefersReducedMotion = useReducedMotion();
  const animDuration = prefersReducedMotion ? 0 : 800;

  if (!summary) return null;

  const modeData = Object.entries(summary.modeCounts).map(([mode, count]) => ({
    mode,
    count,
    fill: MODE_COLORS[mode] ?? '#22D3EE',
  }));

  const topFrom = summary.fromKecamatanCounts[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Rentang Tanggal"
          value={summary.dateSeries.length}
          suffix=" hari aktif"
          note={`${summary.dateRange.min} s/d ${summary.dateRange.max}`}
          accent="cyan"
        />
        <KpiCard
          label="Mode Terbanyak"
          value={summary.modeCounts.BIKE}
          note="BIKE (325) • FOOD (265) • CAR (242) • SHOP (185)"
          accent="blue"
          delay={0.05}
        />
        <KpiCard
          label="Kecamatan Asal Teratas"
          value={topFrom?.count ?? 284}
          note={topFrom?.name ?? 'PONTIANAK KOTA'}
          accent="teal"
          delay={0.1}
        />
        <KpiCard
          label="Rasio TRANSPORT"
          value={Math.round((summary.cleaningStats.transportCount / summary.totalRows) * 1000) / 10}
          suffix="%"
          decimals={1}
          note={`${summary.cleaningStats.transportCount} TRANSPORT vs ${summary.cleaningStats.nonTransportCount} NON-TRANSPORT`}
          accent="amber"
          delay={0.15}
        />
      </div>

      {/* Row 1: Mode & Kecamatan Asal/Tujuan */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Distribusi Mode Transaksi
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            BIKE & CAR membentuk kelas TRANSPORT (567); FOOD & SHOP membentuk NON-TRANSPORT (450).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="mode" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar dataKey="count" name="Jumlah" radius={[8, 8, 0, 0]} animationDuration={animDuration}>
                  {modeData.map((entry) => (
                    <Cell key={entry.mode} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Kecamatan Asal (6 Kecamatan Pontianak)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Pontianak Kota tertinggi dengan 284 transaksi penjemputan.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.fromKecamatanCounts} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis type="number" stroke="#94A3B8" fontSize={12} />
                <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} width={135} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Bar
                  dataKey="count"
                  name="Asal"
                  fill="#22D3EE"
                  radius={[0, 6, 6, 0]}
                  animationDuration={animDuration}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 2: Hourly & Daily */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Transaksi per Jam (00:00 – 23:00)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Perbandingan jam order antara kelas TRANSPORT (cyan) dan NON-TRANSPORT (amber).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.hourlyCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="jam" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="transport"
                  stackId="a"
                  name="TRANSPORT"
                  fill="#22D3EE"
                  animationDuration={animDuration}
                />
                <Bar
                  dataKey="nonTransport"
                  stackId="a"
                  name="NON-TRANSPORT"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                  animationDuration={animDuration}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Transaksi per Hari (Senin – Minggu)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Distribusi mingguan berdasarkan hari_order (0 = Senin).
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summary.dailyCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="transport"
                  name="TRANSPORT"
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  animationDuration={animDuration}
                />
                <Bar
                  dataKey="nonTransport"
                  name="NON-TRANSPORT"
                  fill="#F59E0B"
                  radius={[4, 4, 0, 0]}
                  animationDuration={animDuration}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Row 3: Date Series & Top Routes */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Tren Transaksi Harian (2018-09-10 s/d 2019-03-09)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Volume order harian sepanjang periode dataset.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={summary.dateSeries}>
                <defs>
                  <linearGradient id="gradCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="tanggal" stroke="#94A3B8" fontSize={10} minTickGap={24} />
                <YAxis stroke="#94A3B8" fontSize={11} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Area
                  type="monotone"
                  dataKey="total"
                  name="Total Order"
                  stroke="#22D3EE"
                  fill="url(#gradCyan)"
                  strokeWidth={2}
                  animationDuration={animDuration}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Rute Asal → Tujuan Teratas
          </h2>
          <p className="mb-3 text-xs text-text-secondary">10 pasangan kecamatan paling sering.</p>
          <div className="space-y-2.5">
            {summary.topRoutes.slice(0, 8).map((r, i) => (
              <div key={r.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="truncate text-slate-300">
                  <span className="mr-1.5 font-mono text-accent-cyan">{i + 1}.</span>
                  {r.name}
                </span>
                <span className="shrink-0 rounded-md bg-white/[0.06] px-2 py-0.5 font-mono font-semibold text-slate-100">
                  {r.count}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export default function DataAnalysisPage() {
  return (
    <PageShell
      title="Data Analysis"
      subtitle="Eksplorasi distribusi mode, 6 kecamatan Pontianak, rute teratas, serta pola jam dan harian."
      badge="Exploratory Analysis"
    >
      <DatasetGuard>
        <DataAnalysisContent />
      </DatasetGuard>
    </PageShell>
  );
}
