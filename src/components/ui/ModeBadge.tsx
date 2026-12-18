import type { OjolMode, PredictionLabel } from '@/types/ojol';

const MODE_STYLE: Record<OjolMode, string> = {
  BIKE: 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/35',
  CAR: 'bg-accent-blue/15 text-accent-blue border-accent-blue/35',
  FOOD: 'bg-accent-amber/15 text-accent-amber border-accent-amber/35',
  SHOP: 'bg-accent-teal/15 text-accent-teal border-accent-teal/35',
};

export function ModeBadge({ mode }: { mode: string }) {
  const normalized = mode.trim().toUpperCase() as OjolMode;
  const cls = MODE_STYLE[normalized] ?? 'bg-white/10 text-slate-200 border-border-subtle';
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${cls}`}>
      {normalized}
    </span>
  );
}

export function PredictionBadge({ label }: { label: PredictionLabel }) {
  const isTransport = label === 'TRANSPORT';
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold ${
        isTransport
          ? 'bg-accent-cyan/15 text-accent-cyan border-accent-cyan/35'
          : 'bg-accent-amber/15 text-accent-amber border-accent-amber/35'
      }`}
    >
      {label}
    </span>
  );
}
