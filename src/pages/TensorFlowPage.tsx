import { Cpu, Layers } from 'lucide-react';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { PageShell } from '@/components/common/PageShell';
import { ModelDetailView } from '@/components/models/ModelDetailView';
import { useDataStore } from '@/stores/useDataStore';

function TensorFlowContent() {
  const { tfPredictions, evaluations, summary } = useDataStore();
  const evalRow = evaluations.find((e) => e.model.toLowerCase().includes('tensorflow'));

  return (
    <div className="space-y-6">
      {/* SKPL TensorFlow & Pandas UDF Architecture Summary */}
      <section className="glass-panel rounded-2xl p-5 grid gap-4 md:grid-cols-2">
        <div className="flex items-start gap-3">
          <Layers className="h-5 w-5 text-accent-cyan shrink-0 mt-0.5" />
          <div className="text-xs space-y-1 text-text-secondary">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Arsitektur Model Keras &amp; Inferensi Pandas UDF (SKPL)
            </h2>
            <p>
              <strong className="text-slate-200">Sequential Neural Network</strong> (Dense ReLU +
              Dense 1 neuron Sigmoid, loss <code className="text-slate-200">binary_crossentropy</code>,
              optimizer <code className="text-slate-200">Adam</code>) dilatih dengan split{' '}
              <strong className="text-slate-200">80:20 (seed=42)</strong>, lalu bobot di-broadcast ke
              worker node Spark melalui <strong className="text-slate-200">Pandas UDF</strong>.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Cpu className="h-5 w-5 text-accent-amber shrink-0 mt-0.5" />
          <div className="text-xs space-y-1 text-text-secondary">
            <h2 className="font-display text-sm font-semibold text-slate-100">
              Target SKPL (NFR-01) vs Hasil Aktual Data Uji
            </h2>
            <p>
              Target SKPL menetapkan akurasi uji minimal <strong className="text-slate-200">80%</strong>.
              Pada evaluasi aktual dataset 1.017 baris, TensorFlow mencapai akurasi uji{' '}
              <strong className="text-accent-cyan">60,29%</strong> dan ROC-AUC tertinggi{' '}
              <strong className="text-accent-cyan">0,6211</strong>—menunjukkan fitur waktu &amp;
              kecamatan saja memiliki daya pisah terbatas.
            </p>
          </div>
        </div>
      </section>

      <ModelDetailView
        modelName="TensorFlow (Sequential NN)"
        accentColor="#22D3EE"
        rows={tfPredictions}
        evaluation={evalRow}
        fullDataAccuracy={summary?.fullDataAccuracy.tf ?? 0}
      />
    </div>
  );
}

export default function TensorFlowPage() {
  return (
    <PageShell
      title="TensorFlow (Sequential NN + Pandas UDF)"
      subtitle="Model utama SKPL: Sequential Neural Network dengan broadcast weights dan inferensi terdistribusi Spark Pandas UDF."
      badge="AUC Test 0,6211"
    >
      <DatasetGuard>
        <TensorFlowContent />
      </DatasetGuard>
    </PageShell>
  );
}
