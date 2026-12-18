import { useEffect, useState } from 'react';
import { animate, motion, useReducedMotion } from 'framer-motion';

interface KpiCardProps {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  note?: string;
  accent?: 'cyan' | 'blue' | 'teal' | 'amber' | 'success';
  formatLocale?: boolean;
  delay?: number;
}

const ACCENT_TEXT: Record<NonNullable<KpiCardProps['accent']>, string> = {
  cyan: 'text-accent-cyan',
  blue: 'text-accent-blue',
  teal: 'text-accent-teal',
  amber: 'text-accent-amber',
  success: 'text-accent-success',
};

export function KpiCard({
  label,
  value,
  suffix = '',
  prefix = '',
  decimals = 0,
  note,
  accent = 'cyan',
  formatLocale = true,
  delay = 0,
}: KpiCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [displayVal, setDisplayVal] = useState<number>(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayVal(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 0.75,
      delay,
      ease: [0.2, 0.8, 0.2, 1],
      onUpdate: (latest) => setDisplayVal(latest),
    });
    return () => controls.stop();
  }, [value, delay, prefersReducedMotion]);

  const formatted = formatLocale
    ? displayVal.toLocaleString('id-ID', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : displayVal.toFixed(decimals);

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      className="glass-panel-hover rounded-2xl p-5"
    >
      <p className="text-xs font-medium uppercase tracking-wider text-text-secondary">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold text-slate-100 tabular-nums">
        {prefix}
        {formatted}
        {suffix}
      </p>
      {note && <p className={`mt-1 text-xs ${ACCENT_TEXT[accent]}`}>{note}</p>}
    </motion.div>
  );
}
