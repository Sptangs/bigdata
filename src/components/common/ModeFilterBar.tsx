import type { OjolModeFilter } from '@/stores/useDashboardStore';

interface ModeFilterBarProps {
  value: OjolModeFilter;
  onChange: (mode: OjolModeFilter) => void;
  counts?: Partial<Record<'BIKE' | 'FOOD' | 'CAR' | 'SHOP', number>>;
}

const OPTIONS: OjolModeFilter[] = ['ALL', 'BIKE', 'FOOD', 'CAR', 'SHOP'];

export function ModeFilterBar({ value, onChange, counts }: ModeFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter mode transaksi">
      {OPTIONS.map((opt) => {
        const active = value === opt;
        const count = opt !== 'ALL' && counts ? counts[opt] : undefined;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            aria-pressed={active}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
              active
                ? 'border-accent-cyan/60 bg-accent-cyan/15 text-accent-cyan'
                : 'border-border-subtle bg-white/[0.04] text-text-secondary hover:bg-white/[0.08] hover:text-slate-100'
            }`}
          >
            {opt === 'ALL' ? 'Semua Mode' : opt}
            {count !== undefined && (
              <span className="ml-1.5 opacity-75">({count.toLocaleString('id-ID')})</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
