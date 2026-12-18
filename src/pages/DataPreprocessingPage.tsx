import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { DatasetGuard } from '@/components/common/DatasetGuard';
import { KpiCard } from '@/components/common/KpiCard';
import { PageShell } from '@/components/common/PageShell';
import { DataPipelineSvg } from '@/components/motion/DataPipelineSvg';
import { useDataStore } from '@/stores/useDataStore';

function DataPreprocessingContent() {
  const { raw, clean, summary } = useDataStore();
  const prefersReducedMotion = useReducedMotion();
  const [viewMode, setViewMode] = useState<'side-by-side' | 'raw' | 'clean'>('side-by-side');

  const samplePairs = useMemo(() => {
    const cleanById = new Map(clean.map((c) => [c.id, c]));
    // Pick representative rows: first row, row with 1900/01/00, row with empty to_alamat, row with unparseable coord
    const picks = [
      raw[0],
      raw.find((r) => r.date.includes('1900/01/00')),
      raw.find((r) => !r.to_alamat.trim()),
      raw.find((r) => !r.from_latlng.trim() || !r.from_latlng.includes(',')),
    ].filter((r): r is NonNullable<typeof r> => Boolean(r));

    return picks.map((r) => ({ raw: r, clean: cleanById.get(r.id) }));
  }, [raw, clean]);

  if (!summary) return null;

  const rules = [
    {
      step: '1. Pemisahan Rentang Tanggal',
      desc: 'Memecah kolom date ("mulai s/d selesai") menjadi order_start & order_end; nilai 1900/01/00 00:00 dikosongkan.',
      affected: `${summary.cleaningStats.invalidOrderEndCount} baris invalid`,
      accent: 'text-accent-cyan',
    },
    {
      step: '2. Normalisasi Koordinat',
      desc: 'Konversi koma desimal ("-0,0303277,109,297753") menjadi float from_lat (-0.0303) & from_lng (109.2978).',
      affected: `${summary.coordStats.validCount} titik valid`,
      accent: 'text-accent-success',
    },
    {
      step: '3. Deteksi Anomali Spasial',
      desc: 'Koordinat gagal parse & di luar Pontianak (lat < -0,1 atau lng < 109,25) tetap disimpan di CSV, dikecualikan dari peta 3D.',
      affected: `${summary.coordStats.unparseableCount} gagal parse • ${summary.coordStats.outOfBoundsCount} luar area`,
      accent: 'text-accent-amber',
    },
    {
      step: '4. Standardisasi Teks & Alamat',
      desc: 'to_alamat kosong diisi TIDAK DIKETAHUI, spasi ganda dirapikan, mode dan kecamatan di-trim & uppercase.',
      affected: `${summary.cleaningStats.emptyToAlamatCount} alamat kosong`,
      accent: 'text-accent-blue',
    },
    {
      step: '5. Feature Engineering & Zero-Drop',
      desc: 'Menambahkan jam_order, hari_order (0=Senin), tanggal, durasi_menit, antar_kecamatan, dan label_transport tanpa membuang baris.',
      affected: `1.017 / 1.017 baris dipertahankan`,
      accent: 'text-accent-teal',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Baris Dipertahankan" value={1017} note="0 baris dibuang" accent="success" />
        <KpiCard
          label="Koordinat Valid Peta 3D"
          value={summary.coordStats.validCount}
          note={`${summary.coordStats.unparseableCount} gagal + ${summary.coordStats.outOfBoundsCount} luar Pontianak`}
          accent="cyan"
          delay={0.05}
        />
        <KpiCard
          label="order_end Tidak Valid"
          value={summary.cleaningStats.invalidOrderEndCount}
          note="1900/01/00 00:00 → kosong"
          accent="amber"
          delay={0.1}
        />
        <KpiCard
          label="to_alamat Kosong"
          value={summary.cleaningStats.emptyToAlamatCount}
          note="Diisi TIDAK DIKETAHUI"
          accent="blue"
          delay={0.15}
        />
      </div>

      {/* Animated SVG Pipeline */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Arsitektur &amp; Alur Pipeline PySpark → TensorFlow → Pandas UDF
            </h2>
            <p className="text-xs text-text-secondary">
              6 komponen SKPL: Google Drive → PySpark/Spark SQL → Feature Engineering → TensorFlow/Keras → Broadcast Weights + Pandas UDF → Dashboard.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-2.5 py-1 text-[11px] font-medium text-accent-cyan">
            <Sparkles className="h-3 w-3" /> Seed=42 • Split 80:20
          </span>
        </div>
        <DataPipelineSvg />
        <div className="grid gap-2 sm:grid-cols-5 text-[11px]">
          {[
            { no: 'Tahap 1', title: 'Parsing Waktu', io: 'date → jam_order, hari_order' },
            { no: 'Tahap 2', title: 'Pelabelan Biner', io: 'mode → is_transport (1/0)' },
            { no: 'Tahap 3', title: 'Encoding Kecamatan', io: 'from/to_kecamatan → idx' },
            { no: 'Tahap 4', title: 'Normalisasi Fitur', io: 'Scaling fitur numerik' },
            { no: 'Tahap 5', title: 'Split 80:20', io: 'X_train, X_test, y_train, y_test' },
          ].map((t) => (
            <div key={t.no} className="rounded-xl border border-border-subtle bg-white/[0.02] p-2.5">
              <p className="font-semibold text-accent-cyan">{t.no}: {t.title}</p>
              <p className="mt-0.5 text-text-secondary">{t.io}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5 Cleaning Rules */}
      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        {rules.map((r, idx) => (
          <motion.div
            key={r.step}
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: idx * 0.05 }}
            className="glass-panel rounded-2xl p-4 flex flex-col justify-between"
          >
            <div>
              <h3 className="font-display text-sm font-semibold text-slate-100">{r.step}</h3>
              <p className="mt-2 text-xs leading-relaxed text-text-secondary">{r.desc}</p>
            </div>
            <p className={`mt-3 text-xs font-semibold ${r.accent}`}>{r.affected}</p>
          </motion.div>
        ))}
      </section>

      {/* Interactive Raw vs Clean Comparison */}
      <section className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Perbandingan Mentah vs Bersih (Baris Representatif)
            </h2>
            <p className="text-xs text-text-secondary">
              Perhatikan perubahan format koma desimal, tanggal invalid, dan alamat kosong.
            </p>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-border-subtle bg-white/[0.03] p-1">
            {(
              [
                { id: 'side-by-side', label: 'Berdampingan' },
                { id: 'raw', label: 'Mentah Saja' },
                { id: 'clean', label: 'Bersih Saja' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setViewMode(opt.id)}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  viewMode === opt.id
                    ? 'bg-accent-cyan/20 text-accent-cyan'
                    : 'text-text-secondary hover:text-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {samplePairs.map(({ raw: r, clean: c }) => (
            <motion.div
              key={r.id}
              layout={!prefersReducedMotion}
              className="rounded-xl border border-border-subtle bg-bg-secondary/70 p-4"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-accent-cyan">ID #{r.id}</span>
                <span className="inline-flex items-center gap-1 text-xs text-accent-success">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Ternormalisasi
                </span>
              </div>
              <div
                className={`grid gap-4 ${
                  viewMode === 'side-by-side' ? 'md:grid-cols-[1fr_auto_1fr]' : 'grid-cols-1'
                } items-center`}
              >
                {viewMode !== 'clean' && (
                  <div className="rounded-lg border border-accent-amber/25 bg-accent-amber/5 p-3 text-xs space-y-1">
                    <p className="font-semibold text-accent-amber">RAW</p>
                    <p className="font-mono text-slate-300">date: {r.date}</p>
                    <p className="font-mono text-slate-300">
                      from_latlng: {r.from_latlng || '<kosong>'}
                    </p>
                    <p className="text-slate-300 truncate">
                      to_alamat: {r.to_alamat.trim() || '<kosong>'}
                    </p>
                  </div>
                )}

                {viewMode === 'side-by-side' && (
                  <ArrowRight className="hidden md:block h-4 w-4 text-accent-cyan" />
                )}

                {viewMode !== 'raw' && c && (
                  <div className="rounded-lg border border-accent-cyan/25 bg-accent-cyan/5 p-3 text-xs space-y-1">
                    <p className="font-semibold text-accent-cyan">CLEAN</p>
                    <p className="font-mono text-slate-200">
                      start: {c.order_start} | end: {c.order_end || '<kosong>'} (durasi:{' '}
                      {c.durasi_menit ?? '—'} mnt)
                    </p>
                    <p className="font-mono text-slate-200">
                      lat/lng:{' '}
                      {c.from_lat !== null && c.from_lng !== null
                        ? `${c.from_lat.toFixed(4)} / ${c.from_lng.toFixed(4)}`
                        : '<null>'}
                    </p>
                    <p className="text-slate-200 truncate">to_alamat: {c.to_alamat}</p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function DataPreprocessingPage() {
  return (
    <PageShell
      title="Data Preprocessing"
      subtitle="Aturan pembersihan 1.017 baris transaksi ojol Pontianak dan perbandingan mentah vs bersih."
      badge="Pipeline Cleaning"
    >
      <DatasetGuard>
        <DataPreprocessingContent />
      </DatasetGuard>
    </PageShell>
  );
}
