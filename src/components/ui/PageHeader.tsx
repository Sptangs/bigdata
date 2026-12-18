import type { ReactNode } from 'react';
import { StatusBadge, type StatusTone } from './StatusBadge';

interface PageHeaderProps {
  section: string;
  title: string;
  description: string;
  badgeText?: string;
  badgeTone?: StatusTone;
  actions?: ReactNode;
}

export function PageHeader({
  section,
  title,
  description,
  badgeText,
  badgeTone = 'cyan',
  actions,
}: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 border-b border-slate-800/80 pb-5 md:flex-row md:items-end md:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-400">
            {section}
          </span>
          {badgeText ? <StatusBadge tone={badgeTone}>{badgeText}</StatusBadge> : null}
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
          {title}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-300">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </header>
  );
}
