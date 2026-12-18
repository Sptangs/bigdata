import { useEffect, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { useDataStore } from '@/stores/useDataStore';

interface DatasetGuardProps {
  children: ReactNode;
}

export function DatasetGuard({ children }: DatasetGuardProps) {
  const { status, error, loadData } = useDataStore();

  useEffect(() => {
    if (status === 'idle') {
      void loadData();
    }
  }, [status, loadData]);

  if (status === 'idle' || status === 'loading') {
    return (
      <div className="space-y-6" aria-busy="true" aria-label="Memuat dataset CSV">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-border-subtle bg-white/[0.04] p-5 relative overflow-hidden"
            >
              <div className="h-3 w-24 rounded bg-white/10 animate-pulse" />
              <div className="mt-4 h-7 w-32 rounded bg-white/15 animate-pulse" />
              <div className="mt-2 h-3 w-20 rounded bg-white/10 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="h-72 rounded-2xl border border-border-subtle bg-white/[0.04] animate-pulse" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="glass-panel rounded-2xl border-accent-danger/40 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-accent-danger shrink-0 mt-0.5" />
          <div>
            <h3 className="font-display text-base font-semibold text-slate-100">
              Gagal Memuat Dataset CSV
            </h3>
            <p className="mt-1 text-sm text-text-secondary">{error}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center gap-2 rounded-xl bg-accent-cyan/15 border border-accent-cyan/40 px-4 py-2 text-sm font-medium text-accent-cyan hover:bg-accent-cyan/25 transition-colors"
        >
          <RotateCcw className="h-4 w-4" />
          Coba Lagi
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
