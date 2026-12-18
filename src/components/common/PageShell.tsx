import type { ReactNode } from 'react';

interface PageShellProps {
  title: string;
  subtitle: string;
  badge?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export function PageShell({ title, subtitle, badge, actions, children }: PageShellProps) {
  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
              {title}
            </h2>
            {badge && (
              <span className="rounded-full border border-accent-cyan/30 bg-accent-cyan/10 px-2.5 py-0.5 text-xs font-medium text-accent-cyan">
                {badge}
              </span>
            )}
          </div>
          <p className="text-sm text-text-secondary">{subtitle}</p>
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
