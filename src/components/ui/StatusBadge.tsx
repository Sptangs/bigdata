import { cn } from '@/lib/cn';

export type StatusTone = 'blue' | 'cyan' | 'teal' | 'amber' | 'success' | 'danger' | 'neutral';

const TONE_CLASSES: Record<StatusTone, string> = {
  blue: 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30',
  teal: 'bg-teal-500/15 text-teal-300 border-teal-400/30',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  success: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  danger: 'bg-red-500/15 text-red-300 border-red-400/30',
  neutral: 'bg-slate-500/15 text-slate-300 border-slate-400/25',
};

interface StatusBadgeProps {
  children: React.ReactNode;
  tone?: StatusTone;
  className?: string;
}

export function StatusBadge({ children, tone = 'cyan', className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide',
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
