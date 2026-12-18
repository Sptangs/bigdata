import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Radar } from 'lucide-react';
import { GROUP_LABELS, NAV_ITEMS, type NavItem } from '@/config/navigation';
import { cn } from '@/lib/utils';
import { useDashboardStore } from '@/stores/useDashboardStore';

const GROUPS: NavItem['group'][] = ['explore', 'data', 'models', 'output'];

export function Sidebar() {
  const { sidebarCollapsed, toggleSidebar } = useDashboardStore();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi Utama"
        className={cn(
          'hidden lg:flex flex-col shrink-0 border-r border-border-subtle bg-bg-secondary/90 backdrop-blur-xl transition-all duration-200',
          sidebarCollapsed ? 'w-20' : 'w-64',
        )}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-border-subtle px-4">
          <NavLink
            to="/"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#22D3EE] text-slate-950 shadow-glowCyan">
              <Radar className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight">
                <span className="font-display text-lg font-bold tracking-tight text-slate-100">
                  Ojol<span className="text-accent-cyan">IQ</span>
                </span>
                <p className="text-[11px] text-text-secondary">Pontianak Analytics</p>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="rounded-lg p-1.5 text-text-secondary transition-colors hover:bg-white/5 hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan"
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group);
            return (
              <div key={group}>
                {!sidebarCollapsed && (
                  <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                    {GROUP_LABELS[group]}
                  </p>
                )}
                <ul className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.id}>
                        <NavLink
                          to={item.path}
                          end={item.path === '/'}
                          title={sidebarCollapsed ? item.label : undefined}
                          className={({ isActive }) =>
                            cn(
                              'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
                              isActive
                                ? 'bg-gradient-to-r from-[#3B82F6]/20 to-[#22D3EE]/10 text-accent-cyan border border-accent-cyan/30 shadow-glowCyan'
                                : 'text-text-secondary hover:bg-white/5 hover:text-slate-100 border border-transparent',
                              sidebarCollapsed && 'justify-center px-2',
                            )
                          }
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>

        {/* Footer Info */}
        {!sidebarCollapsed && (
          <div className="border-t border-border-subtle p-4">
            <div className="rounded-xl bg-white/[0.03] border border-border-subtle p-3">
              <p className="text-xs font-medium text-slate-200">Gojek Pontianak</p>
              <p className="mt-0.5 text-[11px] text-text-secondary">
                1.017 transaksi • 6 kec, 29 kel
              </p>
              <p className="mt-1 text-[11px] text-accent-teal">Kelompok 3 • TRPL PNM 2026</p>
            </div>
          </div>
        )}
      </aside>

      {/* Narrow Screen Horizontal Navigation Bar */}
      <nav
        aria-label="Navigasi Mobile"
        className="lg:hidden sticky top-16 z-30 border-b border-border-subtle bg-bg-secondary/95 backdrop-blur-xl px-3 py-2 overflow-x-auto"
      >
        <ul className="flex items-center gap-1.5 min-w-max">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan',
                      isActive
                        ? 'bg-accent-blue/20 text-accent-cyan border border-accent-cyan/30'
                        : 'text-text-secondary hover:bg-white/5 hover:text-slate-100 border border-transparent',
                    )
                  }
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.shortLabel}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
