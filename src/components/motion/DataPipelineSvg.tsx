import { useReducedMotion } from 'framer-motion';

const NODES = [
  { x: 75, y: 70, label: 'Raw CSV', sub: '1.017 × 10', color: '#F59E0B' },
  { x: 255, y: 70, label: 'Clean CSV', sub: '1.017 × 18', color: '#14B8A6' },
  { x: 435, y: 70, label: 'Fitur ML', sub: '6 fitur', color: '#3B82F6' },
  { x: 615, y: 30, label: 'TensorFlow', sub: 'AUC 0,6211', color: '#22D3EE' },
  { x: 615, y: 70, label: 'Random Forest', sub: 'AUC 0,6084', color: '#34D399' },
  { x: 615, y: 110, label: 'Logistic Reg', sub: 'AUC 0,5975', color: '#3B82F6' },
  { x: 795, y: 70, label: 'Voting', sub: '566 sepakat', color: '#22D3EE' },
];

const PATHS = [
  { id: 'p1', d: 'M 125 70 L 205 70', color: '#F59E0B', dur: '2.4s' },
  { id: 'p2', d: 'M 305 70 L 385 70', color: '#14B8A6', dur: '2.4s' },
  { id: 'p3a', d: 'M 485 70 C 525 70, 525 30, 565 30', color: '#22D3EE', dur: '2.8s' },
  { id: 'p3b', d: 'M 485 70 L 565 70', color: '#34D399', dur: '2.4s' },
  { id: 'p3c', d: 'M 485 70 C 525 70, 525 110, 565 110', color: '#3B82F6', dur: '2.8s' },
  { id: 'p4a', d: 'M 665 30 C 705 30, 705 70, 745 70', color: '#22D3EE', dur: '2.8s' },
  { id: 'p4b', d: 'M 665 70 L 745 70', color: '#34D399', dur: '2.4s' },
  { id: 'p4c', d: 'M 665 110 C 705 110, 705 70, 745 70', color: '#3B82F6', dur: '2.8s' },
];

export function DataPipelineSvg() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox="0 0 870 140"
        className="w-full min-w-[680px] h-auto"
        role="img"
        aria-label="Diagram alur data dari Raw CSV ke Clean CSV, Fitur ML, tiga model, dan Voting Prediksi"
      >
        <defs>
          <filter id="glow-dot" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {PATHS.map((p) => (
          <g key={p.id}>
            <path
              id={p.id}
              d={p.d}
              fill="none"
              stroke={p.color}
              strokeOpacity={0.35}
              strokeWidth={2}
              strokeDasharray="4 4"
            />
            {!prefersReducedMotion && (
              <circle r={4} fill={p.color} filter="url(#glow-dot)">
                <animateMotion dur={p.dur} repeatCount="indefinite" path={p.d} />
              </circle>
            )}
          </g>
        ))}

        {NODES.map((n) => (
          <g key={n.label} transform={`translate(${n.x - 50}, ${n.y - 18})`}>
            <rect
              width={100}
              height={36}
              rx={10}
              fill="#0D1425"
              stroke={n.color}
              strokeOpacity={0.55}
              strokeWidth={1.2}
            />
            <text
              x={50}
              y={15}
              textAnchor="middle"
              fill="#F1F5F9"
              fontSize={10.5}
              fontWeight={600}
              fontFamily="Space Grotesk, sans-serif"
            >
              {n.label}
            </text>
            <text
              x={50}
              y={28}
              textAnchor="middle"
              fill="#94A3B8"
              fontSize={8.5}
              fontFamily="Inter, sans-serif"
            >
              {n.sub}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
