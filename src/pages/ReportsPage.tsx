import { Download, FileJson, FileSpreadsheet, FileText, GraduationCap, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { PageShell } from '@/components/common/PageShell';
import { downloadCsv, downloadTextFile } from '@/lib/exportUtils';
import { useDataStore } from '@/stores/useDataStore';

const PROJECT_TITLE =
  'Sistem Prediksi Jenis Layanan Transportasi Gojek Pontianak Menggunakan Big Data PySpark dan TensorFlow Terintegrasi Pandas UDF';

const TEAM_MEMBERS = [
  { name: 'Rizky Fadliansyah', nim: '254311013' },
  { name: 'Septian Angga Saputra', nim: '254311014' },
  { name: 'Cristian Reynaldi', nim: '254311017' },
];

/* ---------- Helper kecil ---------- */

function B({ children, className = 'text-slate-100' }: { children: ReactNode; className?: string }) {
  return <strong className={className}>{children}</strong>;
}

function FindingCard({
  title,
  titleClass,
  children,
}: {
  title: string;
  titleClass: string;
  children: ReactNode;
}) {
  return (
    <section className="glass-panel flex flex-col gap-4 rounded-2xl p-6 sm:p-7">
      <h2 className={`font-display text-base font-semibold ${titleClass}`}>{title}</h2>
      <ul className="space-y-3 text-sm leading-relaxed text-text-secondary">{children}</ul>
    </section>
  );
}

function Bullet({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-50" />
      <span>{children}</span>
    </li>
  );
}

interface ExportAction {
  id: string;
  icon: LucideIcon;
  title: string;
  desc: string;
  /** Kelas Tailwind ditulis utuh agar ikut ter-generate. */
  box: string;
  text: string;
  onClick: () => void;
}

function ExportButton({ icon: Icon, title, desc, box, text, onClick }: Omit<ExportAction, 'id'>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start gap-3 rounded-xl border p-4 text-left transition-colors ${box}`}
    >
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${text}`} />
      <div className="min-w-0">
        <p className={`text-xs font-semibold ${text}`}>{title}</p>
        <p className="mt-0.5 text-[11px] text-text-secondary">{desc}</p>
      </div>
    </button>
  );
}

/* ---------- Konten ---------- */

function ReportsContent() {
  const { summary, evaluations, predictions } = useDataStore();

  if (!summary) return null;

  const handleExportMarkdown = () => {
    const md = `# Laporan Analitik Big Data — Kelompok 3 (Kelas 3-A)
**Judul Sistem**: ${PROJECT_TITLE}
**Institusi**: Program Studi Teknologi Rekayasa Perangkat Lunak, Jurusan Teknik, Politeknik Negeri Madiun (2026)
**Penyusun**: ${TEAM_MEMBERS.map((m) => `${m.name} (${m.nim})`).join(', ')}

## Ringkasan Dataset
- **Periode**: ${summary.dateRange.min} s/d ${summary.dateRange.max} (Puncak: Desember 2018 = 378 transaksi)
- **Total Transaksi**: ${summary.totalRows} baris (0 duplikat id, 3 nilai kosong pada to_alamat)
- **Wilayah**: 6 kecamatan dan 29 kelurahan di Pontianak, Kalimantan Barat
- **Distribusi Layanan**:
  - Transportasi (BIKE + CAR): 567 transaksi (55,75%) — BIKE ${summary.modeCounts.BIKE}, CAR ${summary.modeCounts.CAR}
  - Pesan-Antar (FOOD + SHOP): 450 transaksi (44,25%) — FOOD ${summary.modeCounts.FOOD}, SHOP ${summary.modeCounts.SHOP}
- **Kecamatan Asal Teratas**: ${summary.fromKecamatanCounts[0]?.name} (${summary.fromKecamatanCounts[0]?.count})

## Evaluasi Model ML
${evaluations
        .map(
          (e) =>
            `- **${e.model}**: Akurasi Test ${(e.akurasi_test * 100).toFixed(2)}%, ROC-AUC Test ${e.roc_auc_test.toFixed(4)}${e.rmse !== null ? `, RMSE ${e.rmse.toFixed(4)}, R² ${e.r2?.toFixed(4)}` : ''}`
        )
        .join('\n')}

## Catatan Evaluasi & Keterbatasan
- Target NFR-01 SKPL sebesar 80% akurasi belum tercapai pada data uji (aktual 60,29% TensorFlow, AUC 0,6211).
- Akurasi seluruh data Random Forest (${(summary.fullDataAccuracy.rf * 100).toFixed(1)}%) mencakup data latih (overfitting), sehingga acuan tetap akurasi test (60,29%).
- Ketiga model sepakat pada **${summary.modelAgreement.agreeCount} dari ${summary.totalRows} baris** (${summary.modelAgreement.agreePct.toFixed(1)}%).
`;
    downloadTextFile(md, 'laporan-skpl-ojoliq-pontianak.md', 'text/markdown;charset=utf-8;');
  };

  const handleExportJson = () => {
    downloadTextFile(
      JSON.stringify({ summary, evaluations }, null, 2),
      'ojoliq-summary.json',
      'application/json;charset=utf-8;'
    );
  };

  const exportActions: ExportAction[] = [
    {
      id: 'md',
      icon: FileText,
      title: 'Laporan SKPL (.md)',
      desc: 'Ringkasan Markdown',
      box: 'border-accent-cyan/35 bg-accent-cyan/10 hover:bg-accent-cyan/20',
      text: 'text-accent-cyan',
      onClick: handleExportMarkdown,
    },
    {
      id: 'json',
      icon: FileJson,
      title: 'Ringkasan (.json)',
      desc: 'Metrik & agregasi',
      box: 'border-accent-blue/35 bg-accent-blue/10 hover:bg-accent-blue/20',
      text: 'text-accent-blue',
      onClick: handleExportJson,
    },
    {
      id: 'csv',
      icon: FileSpreadsheet,
      title: 'Prediksi (.csv)',
      desc: '1.017 baris lengkap',
      box: 'border-accent-teal/35 bg-accent-teal/10 hover:bg-accent-teal/20',
      text: 'text-accent-teal',
      onClick: () => downloadCsv(predictions, 'ojol_clean_with_predictions.csv'),
    },
    {
      id: 'print',
      icon: Download,
      title: 'Cetak / Simpan PDF',
      desc: 'Dialog cetak browser',
      box: 'border-border-subtle bg-white/[0.04] hover:bg-white/[0.08]',
      text: 'text-slate-100',
      onClick: () => window.print(),
    },
  ];

  return (
    <div className="space-y-8">
      {/* Identitas Proyek */}
      <section className="glass-panel space-y-6 rounded-2xl p-6 sm:p-7">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-cyan/35 bg-accent-cyan/10 px-3 py-1 font-semibold text-accent-cyan">
              <GraduationCap className="h-3.5 w-3.5" />
              SKPL Big Data • Kelompok 3 (Kelas 3-A)
            </span>
            <span className="text-text-secondary">Politeknik Negeri Madiun • 2026</span>
          </div>

          <h2 className="max-w-4xl font-display text-lg font-bold leading-snug text-slate-100 sm:text-xl">
            {PROJECT_TITLE}
          </h2>

          <p className="text-xs text-text-secondary sm:text-sm">
            Program Studi Teknologi Rekayasa Perangkat Lunak • Jurusan Teknik
          </p>
        </div>

        <div className="border-t border-border-subtle pt-5">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-text-secondary">
            <Users className="h-3.5 w-3.5 text-accent-cyan" />
            Tim Penyusun
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {TEAM_MEMBERS.map((m) => (
              <div
                key={m.nim}
                className="rounded-xl border border-border-subtle bg-white/[0.03] px-4 py-3"
              >
                <p className="text-sm font-semibold text-slate-100">{m.name}</p>
                <p className="mt-0.5 font-mono text-xs text-accent-cyan">NIM {m.nim}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KPI */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Baris"
          value={summary.totalRows}
          note="0 duplikat ID • 29 kelurahan"
          accent="cyan"
        />
        <KpiCard
          label="Puncak Desember 2018"
          value={378}
          note="Transaksi bulanan tertinggi"
          accent="teal"
          delay={0.05}
        />
        <KpiCard
          label="AUC Test Tertinggi"
          value={0.6211}
          decimals={4}
          note="TensorFlow Sequential NN"
          accent="blue"
          delay={0.1}
        />
        <KpiCard
          label="Kesepakatan 3 Model"
          value={summary.modelAgreement.agreeCount}
          note={`${summary.modelAgreement.agreePct.toFixed(1)}% baris sepakat`}
          accent="success"
          delay={0.15}
        />
      </div>

      {/* Temuan */}
      <div className="grid gap-6 lg:grid-cols-2">
        <FindingCard title="1. Ringkasan Dataset & Pipeline PySpark" titleClass="text-accent-cyan">
          <Bullet>
            Total <B>1.017 transaksi</B> (10 Sep 2018 – 9 Mar 2019) mencakup <B>6 kecamatan</B> dan{' '}
            <B>29 kelurahan</B> di Pontianak dengan 0 duplikat ID.
          </Bullet>
          <Bullet>
            Layanan <B>Transportasi (BIKE + CAR)</B> berjumlah <B>567 (55,75%)</B> dan{' '}
            <B>Pesan-Antar (FOOD + SHOP)</B> berjumlah <B>450 (44,25%)</B>.
          </Bullet>
          <Bullet>
            Kecamatan asal terbanyak: <B>Pontianak Kota (284)</B>, diikuti Pontianak Selatan (179).
          </Bullet>
        </FindingCard>

        <FindingCard title="2. Evaluasi Model & Catatan NFR-01" titleClass="text-accent-amber">
          <Bullet>
            Pada data uji (split 80:20, seed=42), <B>TensorFlow</B> meraih ROC-AUC tertinggi (
            <B>0,6211</B>, akurasi <B>60,29%</B>).
          </Bullet>
          <Bullet>
            Random Forest mencatat akurasi uji <B>60,29%</B> (AUC 0,6084), namun akurasi seluruh
            data <B className="text-accent-amber">88,8%</B> karena overfitting pada data latih.
          </Bullet>
          <Bullet>
            Target NFR-01 SKPL (80%) belum tercapai dari fitur waktu & kecamatan saja; ketiga model
            sepakat pada <B>566 / 1.017 baris</B>.
          </Bullet>
        </FindingCard>
      </div>

      {/* Ekspor */}
      <section className="glass-panel space-y-5 rounded-2xl p-6 sm:p-7">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-100">
            Ekspor Laporan & Dataset
          </h2>
          <p className="mt-1 text-xs text-text-secondary">
            Pilih format unduhan untuk dokumentasi SKPL atau analisis lanjutan.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {exportActions.map(({ id, ...action }) => (
            <ExportButton key={id} {...action} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <PageShell
      title="Reports & Export"
      subtitle="Identitas proyek SKPL, ringkasan eksekutif hasil evaluasi model ML, dan ekspor berkas laporan."
      badge="TRPL PNM 2026"
    >
      <DatasetGuard>
        <ReportsContent />
      </DatasetGuard>
    </PageShell>
  );
}