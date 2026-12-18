import { useReducedMotion } from 'framer-motion';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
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

const TOOLTIP_STYLE = {
  backgroundColor: '#0D1425',
  border: '1px solid rgba(34,211,238,0.35)',
  borderRadius: '12px',
  color: '#F1F5F9',
  fontSize: '12px',
};

function ModelComparisonContent() {
  const { evaluations, summary } = useDataStore();
  const prefersReducedMotion = useReducedMotion();
  const animDuration = prefersReducedMotion ? 0 : 800;

  if (!summary) return null;

  const fullVsTest = [
    {
      model: 'TensorFlow',
      testAcc: 60.29,
      fullAcc: Number((summary.fullDataAccuracy.tf * 100).toFixed(1)),
      auc: 62.11,
    },
    {
      model: 'Random Forest',
      testAcc: 60.29,
      fullAcc: Number((summary.fullDataAccuracy.rf * 100).toFixed(1)),
      auc: 60.84,
    },
    {
      model: 'Logistic Regression',
      testAcc: 58.82,
      fullAcc: Number((summary.fullDataAccuracy.lr * 100).toFixed(1)),
      auc: 59.75,
    },
  ];

  const modeAccChart = summary.modeAccuracy.map((m) => ({
    mode: m.mode,
    TensorFlow: Number((m.tfAccuracy * 100).toFixed(1)),
    'Random Forest': Number((m.rfAccuracy * 100).toFixed(1)),
    'Logistic Reg': Number((m.lrAccuracy * 100).toFixed(1)),
  }));

  const voteData = ([0, 1, 2, 3] as const).map((v) => ({
    votes: `${v} Model`,
    count: summary.modelAgreement.voteDistribution[v],
  }));

  return (
    <div className="space-y-6">
      <div
        role="alert"
        className="glass-panel rounded-2xl border-accent-amber/45 bg-accent-amber/10 p-4 flex items-start gap-3"
      >
        <AlertTriangle className="h-5 w-5 text-accent-amber shrink-0 mt-0.5" />
        <div className="text-xs sm:text-sm text-slate-200 leading-relaxed">
          <strong className="text-accent-amber">Catatan Evaluasi &amp; Overfitting:</strong> Akurasi
          seluruh data Random Forest (<strong>88,8%</strong>) jauh lebih tinggi karena mencakup data
          latih, sedangkan pada data uji akurasinya <strong>60,29%</strong> (setara TensorFlow) dengan
          ROC-AUC test tertinggi dipegang oleh <strong>TensorFlow (0,6211)</strong>. Seluruh model
          memiliki keterbatasan AUC (~0,60–0,62).
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="ROC-AUC Test Tertinggi"
          value={0.6211}
          decimals={4}
          note="TensorFlow (Sequential NN)"
          accent="cyan"
        />
        <KpiCard
          label="Baris Sepakat (3 Model)"
          value={summary.modelAgreement.agreeCount}
          note={`${summary.modelAgreement.agreePct.toFixed(1)}% dari 1.017 baris`}
          accent="success"
          delay={0.05}
        />
        <KpiCard
          label="Suara 3 Model TRANSPORT"
          value={summary.modelAgreement.voteDistribution[3]}
          note="Ketiganya memprediksi TRANSPORT"
          accent="blue"
          delay={0.1}
        />
        <KpiCard
          label="Baris Berbeda Pendapat"
          value={summary.modelAgreement.disagreeCount}
          note="votes = 1 atau 2"
          accent="amber"
          delay={0.15}
        />
      </div>

      {/* Test Evaluation Table */}
      <section className="glass-panel rounded-2xl overflow-hidden">
        <div className="border-b border-border-subtle px-5 py-4">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Tabel Metrik Evaluasi Test (evaluasi_perbandingan_model.csv)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-subtle bg-white/[0.03] text-xs uppercase text-text-secondary">
              <tr>
                <th className="px-5 py-3">Model</th>
                <th className="px-5 py-3">Akurasi Test</th>
                <th className="px-5 py-3">ROC-AUC Test</th>
                <th className="px-5 py-3">Akurasi Seluruh Data</th>
                <th className="px-5 py-3">RMSE</th>
                <th className="px-5 py-3">R²</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {evaluations.map((ev) => {
                const isRf = ev.model.toLowerCase().includes('random forest');
                const isTf = ev.model.toLowerCase().includes('tensorflow');
                const fullAcc = isTf
                  ? summary.fullDataAccuracy.tf
                  : isRf
                    ? summary.fullDataAccuracy.rf
                    : summary.fullDataAccuracy.lr;
                return (
                  <tr key={ev.model} className="hover:bg-white/[0.04]">
                    <td className="px-5 py-3 font-medium text-slate-100">{ev.model}</td>
                    <td className="px-5 py-3 font-mono text-accent-cyan">
                      {(ev.akurasi_test * 100).toFixed(2)}%
                    </td>
                    <td className="px-5 py-3 font-mono text-slate-200">
                      {ev.roc_auc_test.toFixed(4)}
                    </td>
                    <td
                      className={`px-5 py-3 font-mono ${
                        isRf ? 'text-accent-amber font-semibold' : 'text-slate-300'
                      }`}
                    >
                      {(fullAcc * 100).toFixed(1)}% {isRf && '(overfit data latih)'}
                    </td>
                    <td className="px-5 py-3 font-mono text-text-secondary">
                      {ev.rmse !== null ? ev.rmse.toFixed(4) : '—'}
                    </td>
                    <td className="px-5 py-3 font-mono text-text-secondary">
                      {ev.r2 !== null ? ev.r2.toFixed(4) : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass-panel rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-100">
            Akurasi Test vs Seluruh Data (%)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Lonjakan RF pada seluruh data (88,8%) menandakan overfitting terhadap data latih.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fullVsTest}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="model" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar
                  dataKey="testAcc"
                  name="Akurasi Test (%)"
                  fill="#22D3EE"
                  radius={[4, 4, 0, 0]}
                  animationDuration={animDuration}
                />
                <Bar
                  dataKey="fullAcc"
                  name="Seluruh Data (%)"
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
            Akurasi per Mode Transaksi (%)
          </h2>
          <p className="mb-4 text-xs text-text-secondary">
            Perbandingan ketepatan prediksi tiap model pada BIKE, FOOD, CAR, dan SHOP.
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modeAccChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="mode" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="TensorFlow" fill="#22D3EE" radius={[4, 4, 0, 0]} animationDuration={animDuration} />
                <Bar dataKey="Random Forest" fill="#34D399" radius={[4, 4, 0, 0]} animationDuration={animDuration} />
                <Bar dataKey="Logistic Reg" fill="#3B82F6" radius={[4, 4, 0, 0]} animationDuration={animDuration} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Motion #4: Model Agreement Flow + Vote Distribution */}
      <section className="glass-panel rounded-2xl p-5 grid gap-6 lg:grid-cols-2 items-center">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            Alur Kesepakatan 3 Model (Voting TRANSPORT 0–3)
          </h2>
          <p className="mt-1 mb-4 text-xs text-text-secondary">
            Ketiga model sepakat penuh pada <strong className="text-slate-100">566 dari 1.017 baris (55,7%)</strong>:
            177 baris (0 suara TRANSPORT) dan 389 baris (3 suara TRANSPORT).
          </p>
          <svg viewBox="0 0 420 170" className="w-full h-auto" role="img" aria-label="Alur suara tiga model">
            {[
              { y: 28, label: 'TensorFlow', color: '#22D3EE', d: 'M 110 28 C 190 28, 190 85, 250 85' },
              { y: 85, label: 'Random Forest', color: '#34D399', d: 'M 110 85 L 250 85' },
              { y: 142, label: 'Logistic Reg', color: '#3B82F6', d: 'M 110 142 C 190 142, 190 85, 250 85' },
            ].map((m) => (
              <g key={m.label}>
                <rect x={8} y={m.y - 15} width={102} height={30} rx={8} fill="#0D1425" stroke={m.color} strokeOpacity={0.6} />
                <text x={59} y={m.y + 4} textAnchor="middle" fill="#F1F5F9" fontSize={10.5} fontWeight={600}>
                  {m.label}
                </text>
                <path d={m.d} fill="none" stroke={m.color} strokeOpacity={0.4} strokeWidth={2} />
                {!prefersReducedMotion && (
                  <circle r={3.5} fill={m.color}>
                    <animateMotion dur="2.6s" repeatCount="indefinite" path={m.d} />
                  </circle>
                )}
              </g>
            ))}
            <rect x={250} y={55} width={155} height={60} rx={12} fill="#111A2E" stroke="#22D3EE" strokeOpacity={0.5} />
            <text x={327} y={80} textAnchor="middle" fill="#22D3EE" fontSize={12} fontWeight={700}>
              566 Sepakat (55,7%)
            </text>
            <text x={327} y={98} textAnchor="middle" fill="#94A3B8" fontSize={9.5}>
              0: 177 • 1: 181 • 2: 270 • 3: 389
            </text>
          </svg>
        </div>

        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={voteData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="votes" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={12} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="count" name="Jumlah Baris" fill="#22D3EE" radius={[6, 6, 0, 0]} animationDuration={animDuration} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-text-secondary px-1">
        <CheckCircle2 className="h-3.5 w-3.5 text-accent-success" />
        <span>Semua metrik dihitung langsung dari 1.017 baris CSV dan hasil evaluasi test.</span>
      </div>
    </div>
  );
}

export default function ModelComparisonPage() {
  return (
    <PageShell
      title="Model Comparison"
      subtitle="Perbandingan metrik test, akurasi seluruh data, akurasi per mode, dan kesepakatan 3 model."
      badge="Evaluasi Komparatif"
    >
      <DatasetGuard>
        <ModelComparisonContent />
      </DatasetGuard>
    </PageShell>
  );
}
