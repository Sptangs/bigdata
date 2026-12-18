import { Bell, CheckCircle2, AlertCircle, Loader2, Radar, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { NAV_ITEMS } from '@/config/navigation';
import { useDashboardStore } from '@/stores/useDashboardStore';

export function Topbar() {
  const location = useLocation();
  const { searchQuery, setSearchQuery, datasetStatus } = useDashboardStore();

  const currentNav =
    NAV_ITEMS.find((item) => item.path === location.pathname) ?? NAV_ITEMS[0];

  return (
    <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border-subtle bg-bg-primary/85 px-4 sm:px-6 backdrop-blur-xl">
      {/* Left: Mobile Brand + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex lg:hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#22D3EE] text-slate-950">
          <Radar className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-100 truncate">
            {currentNav.label}
          </h1>
          <p className="hidden sm:block text-xs text-text-secondary truncate">
            Sistem Prediksi Layanan Transportasi Gojek Pontianak • PySpark &amp; TensorFlow Pandas UDF
          </p>
        </div>
      </div>

      {/* Right: Search, Dataset Status, Notification */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="relative hidden md:block w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ID, alamat, kecamatan..."
            aria-label="Pencarian global dataset"
            className="w-full rounded-xl border border-border-subtle bg-white/[0.04] py-1.5 pl-9 pr-3 text-sm text-slate-100 placeholder:text-text-muted transition-colors focus:border-accent-cyan/50 focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-accent-cyan/20"
          />
        </div>

        {/* Dataset Status Pill */}
        <div
          role="status"
          aria-live="polite"
          className="flex items-center gap-1.5 rounded-full border border-border-subtle bg-white/[0.04] px-3 py-1 text-xs font-medium"
        >
          {datasetStatus === 'loading' && (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-accent-cyan" />
              <span className="text-accent-cyan">Memuat CSV...</span>
            </>
          )}
          {datasetStatus === 'ready' && (
            <>
              <CheckCircle2 className="h-3.5 w-3.5 text-accent-success" />
              <span className="text-accent-success">1.017 Baris Siap</span>
            </>
          )}
          {datasetStatus === 'error' && (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-accent-danger" />
              <span className="text-accent-danger">Gagal Muat</span>
            </>
          )}
          {datasetStatus === 'idle' && (
            <>
              <span className="h-2 w-2 rounded-full bg-accent-teal" />
              <span className="text-text-secondary">Siap</span>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Notifikasi sistem"
          title="Catatan Data: RF overfitting pada data latih; AUC test ~0,60–0,62"
          className="relative rounded-xl border border-border-subtle bg-white/[0.04] p-2 text-text-secondary transition-colors hover:bg-white/[0.08] hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent-amber" />
        </button>
      </div>
    </header>
  );
}
