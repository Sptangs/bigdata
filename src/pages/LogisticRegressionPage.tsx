import { DatasetGuard } from '@/components/common/DatasetGuard';
import { PageShell } from '@/components/common/PageShell';
import { ModelDetailView } from '@/components/models/ModelDetailView';
import { useDataStore } from '@/stores/useDataStore';

function LogisticRegressionContent() {
  const { lrPredictions, evaluations, summary } = useDataStore();
  const evalRow = evaluations.find((e) => e.model.toLowerCase().includes('regression'));

  return (
    <ModelDetailView
      modelName="Logistic Regression"
      accentColor="#3B82F6"
      rows={lrPredictions}
      evaluation={evalRow}
      fullDataAccuracy={summary?.fullDataAccuracy.lr ?? 0}
      showRegressionMetrics
    />
  );
}

export default function LogisticRegressionPage() {
  return (
    <PageShell
      title="Logistic Regression"
      subtitle="Baseline linear model dengan metrik klasifikasi (AUC 0,5975) serta RMSE (0,4885) dan R² (0,0322)."
      badge="RMSE 0,4885 • R² 0,0322"
    >
      <DatasetGuard>
        <LogisticRegressionContent />
      </DatasetGuard>
    </PageShell>
  );
}
