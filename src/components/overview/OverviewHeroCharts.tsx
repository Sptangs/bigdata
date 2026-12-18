import { useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { MapPin, Clock } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { CleanTransaction, HourlyCountItem } from '@/types/ojol';

interface OverviewHeroChartsProps {
  clean: CleanTransaction[];
  hourlyCounts: HourlyCountItem[];
}

const TOOLTIP_STYLE = {
  backgroundColor: '#0D1425',
  border: '1px solid rgba(34, 211, 238, 0.35)',
  borderRadius: '12px',
  color: '#F1F5F9',
  fontSize: '12px',
};

export function OverviewHeroCharts({ clean, hourlyCounts }: OverviewHeroChartsProps) {
  const [direction, setDirection] = useState<'from' | 'to'>('from');
  const prefersReducedMotion = useReducedMotion();
  const animDuration = prefersReducedMotion ? 0 : 700;

  const districtData = useMemo(() => {
    const map = new Map<string, { name: string; transport: number; nonTransport: number; total: number }>();
    for (const row of clean) {
      const key = direction === 'from' ? row.from_kecamatan : row.to_kecamatan;
      const entry = map.get(key) ?? {
        name: key.replace('PONTIANAK ', 'PTK '),
        transport: 0,
        nonTransport: 0,
        total: 0,
      };
      entry.total += 1;
      if (row.label_transport === 1) entry.transport += 1;
      else entry.nonTransport += 1;
      map.set(key, entry);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [clean, direction]);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: 6 Kecamatan Pontianak (TRANSPORT vs NON-TRANSPORT) */}
      <section className="glass-panel rounded-2xl p-5 lg:col-span-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-display text-base font-semibold text-slate-100">
              <MapPin className="h-4 w-4 text-accent-cyan" />
              Transaksi per Kecamatan Pontianak
            </h2>
            <p className="text-xs text-text-secondary">
              Perbandingan kelas TRANSPORT (BIKE/CAR) vs NON-TRANSPORT (FOOD/SHOP) di 6 kecamatan.
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-border-subtle bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setDirection('from')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                direction === 'from'
                  ? 'bg-accent-cyan/20 text-accent-cyan'
                  : 'text-text-secondary hover:text-slate-100'
              }`}
            >
              Asal Jemput
            </button>
            <button
              type="button"
              onClick={() => setDirection('to')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                direction === 'to'
                  ? 'bg-accent-blue/20 text-accent-blue'
                  : 'text-text-secondary hover:text-slate-100'
              }`}
            >
              Tujuan Antar
            </button>
          </div>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={districtData} layout="vertical" margin={{ left: 10, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis type="number" stroke="#94A3B8" fontSize={11} />
              <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} width={115} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar
                dataKey="transport"
                stackId="a"
                name="TRANSPORT"
                fill="#22D3EE"
                animationDuration={animDuration}
              />
              <Bar
                dataKey="nonTransport"
                stackId="a"
                name="NON-TRANSPORT"
                fill="#F59E0B"
                radius={[0, 6, 6, 0]}
                animationDuration={animDuration}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Right: Hourly Order Pattern */}
      <section className="glass-panel rounded-2xl p-5 lg:col-span-5">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 font-display text-base font-semibold text-slate-100">
            <Clock className="h-4 w-4 text-accent-blue" />
            Pola Jam Order (00:00 – 23:00)
          </h2>
          <p className="text-xs text-text-secondary">
            Volume transaksi per jam untuk melihat jam sibuk TRANSPORT vs NON-TRANSPORT.
          </p>
        </div>

        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={hourlyCounts} margin={{ left: -10, right: 8 }}>
              <defs>
                <linearGradient id="ovCyan" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="ovAmber" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
              <XAxis dataKey="jam" stroke="#94A3B8" fontSize={11} />
              <YAxis stroke="#94A3B8" fontSize={11} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="transport"
                name="TRANSPORT"
                stroke="#22D3EE"
                fill="url(#ovCyan)"
                strokeWidth={2}
                animationDuration={animDuration}
              />
              <Area
                type="monotone"
                dataKey="nonTransport"
                name="NON-TRANSPORT"
                stroke="#F59E0B"
                fill="url(#ovAmber)"
                strokeWidth={2}
                animationDuration={animDuration}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
