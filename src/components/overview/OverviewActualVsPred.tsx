import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, GitCompare } from 'lucide-react';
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
import type { PredictionTransaction } from '@/types/ojol';

interface OverviewActualVsPredProps {
  predictions: PredictionTransaction[];
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0D1425',
  border: '1px solid rgba(34, 211, 238, 0.35)',
  borderRadius: '12px',
  color: '#F1F5F9',
  fontSize: '12px',
};

export function OverviewActualVsPred({ predictions }: OverviewActualVsPredProps) {
  const prefersReducedMotion = useReducedMotion();
  const animDuration = prefersReducedMotion ? 0 : 700;

  const { chartData, confusionRows } = useMemo(() => {
    let actualT = 0;
    let actualNT = 0;

    const stats = {
      tf: { name: 'TensorFlow', t: 0, nt: 0, tp: 0, tn: 0, fp: 0, fn: 0 },
      rf: { name: 'Random Forest*', t: 0, nt: 0, tp: 0, tn: 0, fp: 0, fn: 0 },
      lr: { name: 'Logistic Reg', t: 0, nt: 0, tp: 0, tn: 0, fp: 0, fn: 0 },
    };

    for (const p of predictions) {
      const act = p.label_transport === 1;
      if (act) actualT += 1;
      else actualNT += 1;

      const models = [
        { key: 'tf' as const, pred: p.t_tf === 1 },
        { key: 'rf' as const, pred: p.t_rf === 1 },
        { key: 'lr' as const, pred: p.t_lr === 1 },
      ];

      for (const m of models) {
        const s = stats[m.key];
        if (m.pred) s.t += 1;
        else s.nt += 1;

        if (act && m.pred) s.tp += 1;
        else if (!act && !m.pred) s.tn += 1;
        else if (!act && m.pred) s.fp += 1;
        else s.fn += 1;
      }
    }

    const chart = [
      { label: 'Aktual (CSV)', TRANSPORT: actualT, 'NON-TRANSPORT': actualNT },
      { label: 'TensorFlow', TRANSPORT: stats.tf.t, 'NON-TRANSPORT': stats.tf.nt },
      { label: 'Random Forest*', TRANSPORT: stats.rf.t, 'NON-TRANSPORT': stats.rf.nt },
      { label: 'Logistic Reg', TRANSPORT: stats.lr.t, 'NON-TRANSPORT': stats.lr.nt },
    ];

    const rows = [stats.tf, stats.rf, stats.lr].map((s) => ({
      ...s,
      correct: s.tp + s.tn,
      pct: predictions.length ? ((s.tp + s.tn) / predictions.length) * 100 : 0,
    }));

    return { chartData: chart, confusionRows: rows };
  }, [predictions]);

  return (
    <section className="glass-panel rounded-2xl p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-slate-100">
            <GitCompare className="h-4 w-4 text-accent-cyan" />
            Aktual vs Prediksi (1.017 Baris)
          </h2>
          <p className="text-xs text-text-secondary">
            Perbandingan kelas aktual (<code className="text-slate-200">label_transport</code>)
            dengan hasil prediksi TensorFlow, Random Forest, dan Logistic Regression dari{' '}
            <code className="text-slate-200">ojol_clean_with_predictions.csv</code>.
          </p>
        </div>

        <Link
          to="/prediction-explorer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-accent-cyan/40 bg-accent-cyan/10 px-3 py-1.5 text-xs font-semibold text-accent-cyan hover:bg-accent-cyan/20 transition-colors"
        >
          Jelajahi Per Baris
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-center">
        {/* Left: Grouped Bar Chart */}
        <div className="h-64 lg:col-span-6">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="label" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="TRANSPORT"
                fill="#22D3EE"
                radius={[4, 4, 0, 0]}
                animationDuration={animDuration}
              />
              <Bar
                dataKey="NON-TRANSPORT"
                fill="#F59E0B"
                radius={[4, 4, 0, 0]}
                animationDuration={animDuration}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Right: Confusion Summary Table */}
        <div className="lg:col-span-6 overflow-x-auto rounded-xl border border-border-subtle bg-white/[0.02]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border-subtle bg-white/[0.03] uppercase text-text-secondary">
              <tr>
                <th className="px-3.5 py-2.5">Model</th>
                <th className="px-3 py-2.5">Benar (TP+TN)</th>
                <th className="px-3 py-2.5">TP</th>
                <th className="px-3 py-2.5">TN</th>
                <th className="px-3 py-2.5">FP</th>
                <th className="px-3 py-2.5">FN</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {confusionRows.map((r) => (
                <tr key={r.name} className="hover:bg-white/[0.03]">
                  <td className="px-3.5 py-2.5 font-semibold text-slate-100">{r.name}</td>
                  <td className="px-3 py-2.5 font-mono text-accent-cyan">
                    {r.correct} ({r.pct.toFixed(1)}%)
                  </td>
                  <td className="px-3 py-2.5 font-mono text-accent-success">{r.tp}</td>
                  <td className="px-3 py-2.5 font-mono text-accent-blue">{r.tn}</td>
                  <td className="px-3 py-2.5 font-mono text-accent-amber">{r.fp}</td>
                  <td className="px-3 py-2.5 font-mono text-accent-danger">{r.fn}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-border-subtle px-3.5 py-2 text-[11px] text-text-secondary">
            *Random Forest mencakup data latih (overfitting, test akurasi = 60,29%).
          </p>
        </div>
      </div>
    </section>
  );
}
