import { useReducedMotion } from 'framer-motion';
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
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { PageShell } from '@/components/common/PageShell';
import { DataPipelineSvg } from '@/components/motion/DataPipelineSvg';
import { OverviewActualVsPred } from '@/components/overview/OverviewActualVsPred';
import { OverviewHeroCharts } from '@/components/overview/OverviewHeroCharts';
import { useDataStore } from '@/stores/useDataStore';

const MODE_COLORS: Record<string, string> = {
  BIKE: '#22D3EE',
  FOOD: '#F59E0B',
  CAR: '#3B82F6',
  SHOP: '#14B8A6',
};

function OverviewContent() {
  const { clean, predictions, summary } = useDataStore();
  const prefersReducedMotion = useReducedMotion();

  if (!summary) return null;

  const modeData = Object.entries(summary.modeCounts).map(([mode, count]) => ({
    mode,
    count,
    fill: MODE_COLORS[mode] ?? '#22D3EE',
  }));

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Transaksi"
          value={summary.totalRows}
          note="6 kecamatan, 29 kelurahan • 10 Sep 2018 – 9 Mar 2019"
          accent="cyan"
        />
        <KpiCard
          label="Kecamatan Asal Teratas"
          value={summary.fromKecamatanCounts[0]?.count ?? 284}
          note={summary.fromKecamatanCounts[0]?.name ?? 'PONTIANAK KOTA'}
          accent="blue"
          delay={0.05}
        />
        <KpiCard
          label="AUC Test Terbaik"
          value={0.6211}
          decimals={4}
          note="TensorFlow (Akurasi Test 60,29%)"
          accent="teal"
          delay={0.1}
        />
        <KpiCard
          label="Kesepakatan 3 Model"
          value={summary.modelAgreement.agreeCount}
          suffix=" / 1.017"
          note={`${summary.modelAgreement.agreePct.toFixed(1)}% baris sepakat`}
          accent="amber"
          delay={0.15}
        />
      </div>

      {/* Clear 2D District & Hourly Overview Charts */}
      <OverviewHeroCharts clean={clean} hourlyCounts={summary.hourlyCounts} />

      {/* Actual vs Prediction Comparison */}
      <OverviewActualVsPred predictions={predictions} />

      {/* Pipeline + Mode Distribution */}
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Alur Data Analitik
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Dari 1.017 baris mentah ke data bersih, ekstraksi fitur, dan evaluasi 3 model ML.
          </p>
          <DataPipelineSvg />
        </section>

        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Distribusi Jenis Layanan
          </h2>
          <p className="mb-3 text-xs text-text-secondary">
            Transportasi (BIKE+CAR): 567 (55,75%) • Pesan-Antar (FOOD+SHOP): 450 (44,25%)
          </p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="mode" stroke="#94A3B8" fontSize={11} />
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
                <Bar
                  dataKey="count"
                  name="Transaksi"
                  radius={[6, 6, 0, 0]}
                  animationDuration={prefersReducedMotion ? 0 : 800}
                >
                  {modeData.map((entry) => (
                    <Cell key={entry.mode} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <PageShell
      title="Sistem Prediksi Jenis Layanan Transportasi Gojek Pontianak"
      subtitle="Menggunakan Big Data PySpark dan TensorFlow Terintegrasi Pandas UDF • 1.017 transaksi historis (10 Sep 2018 – 9 Mar 2019)."
      badge="Kelompok 3 • TRPL PNM 2026"
    >
      <DatasetGuard>
        <OverviewContent />
      </DatasetGuard>
    </PageShell>
  );
}
