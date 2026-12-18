import { DatasetGuard } from '@/components/common/DatasetGuard';
import { PageShell } from '@/components/common/PageShell';
import { ModelDetailView } from '@/components/models/ModelDetailView';
import { useDataStore } from '@/stores/useDataStore';

function RandomForestContent() {
  const { rfPredictions, evaluations, summary } = useDataStore();
  const evalRow = evaluations.find((e) => e.model.toLowerCase().includes('random forest'));

  return (
    <ModelDetailView
      modelName="Random Forest (100 Trees)"
      accentColor="#34D399"
      rows={rfPredictions}
      evaluation={evalRow}
      fullDataAccuracy={summary?.fullDataAccuracy.rf ?? 0}
      overfittingWarning="Akurasi seluruh data (88,8%) jauh lebih tinggi daripada akurasi test (60,29%) karena evaluasi seluruh 1.017 baris mencakup data latih yang dihafal oleh 100 pohon keputusan. Gunakan akurasi test (60,29%) dan ROC-AUC test (0,6084) sebagai acuan generalisasi—jangan menyebut Random Forest sebagai model terbaik berdasarkan angka 88,8%."
    />
  );
}

export default function RandomForestPage() {
  return (
    <PageShell
      title="Random Forest (100 Trees)"
      subtitle="Evaluasi model Random Forest beserta catatan penting terkait overfitting pada data latih."
      badge="AUC Test 0,6084"
    >
      <DatasetGuard>
        <RandomForestContent />
      </DatasetGuard>
    </PageShell>
  );
}
