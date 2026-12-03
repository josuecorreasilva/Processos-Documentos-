"use client";

const MESES = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
];

const PALETTE = [
  "#10b981",
  "#f59e0b",
  "#f87171",
  "#3b82f6",
  "#a78bfa",
  "#06b6d4",
  "#64748b",
];

interface BarChartProps {
  data: Record<string, number>;
  color: string;
  formatMonth?: boolean;
  ariaLabel: string;
}

export function BarChart({
  data,
  color,
  formatMonth = false,
  ariaLabel,
}: BarChartProps) {
  const keys = Object.keys(data).sort();
  if (!keys.length) {
    return <p className="muted">Sem dados.</p>;
  }

  const width = Math.max(320, keys.length * 38 + 50);
  const height = 220;
  const maxVal = Math.max(1, ...keys.map((k) => data[k]));

  return (
    <div className="chart-scroll">
      <svg width={width} height={height} role="img" aria-label={ariaLabel}>
        <line
          x1={30}
          y1={height - 50}
          x2={width - 5}
          y2={height - 50}
          stroke="#2d3a4b"
        />
        {keys.map((k, i) => {
          const val = data[k];
          const barH = Math.round(((height - 90) * val) / maxVal);
          const x = 40 + i * 38;
          const y = height - 50 - barH;
          const label = formatMonth
            ? k.replace(
                /^(\d{4})-(\d\d)$/,
                (_, year: string, month: string) => {
                  const idx = Number(month) - 1;
                  return `${MESES[idx] ?? month}/${year.slice(2)}`;
                },
              )
            : k;

          return (
            <g key={k}>
              <rect x={x} y={y} width={26} height={barH} fill={color} rx={3}>
                <title>{`${k}: ${val}`}</title>
              </rect>
              <text x={x + 13} y={y - 5} textAnchor="middle" fill="#cbd5e1">
                {val}
              </text>
              <text
                transform={`translate(${x + 13},${height - 38}) rotate(-45)`}
                textAnchor="end"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface PieChartProps {
  data: Record<string, number>;
  ariaLabel: string;
}

export function PieChart({ data, ariaLabel }: PieChartProps) {
  const keys = Object.keys(data);
  const total = keys.reduce((acc, k) => acc + data[k], 0);
  if (!total) {
    return <p className="muted">Sem dados.</p>;
  }

  const cx = 90;
  const cy = 90;
  const radius = 76;
  const height = Math.max(180, 24 + keys.length * 22);

  let angle = -Math.PI / 2;
  const slices = keys.map((k, i) => {
    const val = data[k];
    const col = PALETTE[i % PALETTE.length];
    const startAngle = angle;
    const delta = (2 * Math.PI * val) / total;
    const endAngle = startAngle + delta;
    angle = endAngle;

    const largeArc = delta > Math.PI ? 1 : 0;
    const x1 = cx + radius * Math.cos(startAngle);
    const y1 = cy + radius * Math.sin(startAngle);
    const x2 = cx + radius * Math.cos(endAngle);
    const y2 = cy + radius * Math.sin(endAngle);
    const pct = Math.round((100 * val) / total);
    const shortLabel = k.length > 22 ? `${k.slice(0, 21)}…` : k;

    return {
      key: k,
      val,
      col,
      pct,
      shortLabel,
      index: i,
      path: `M${cx},${cy} L${x1},${y1} A${radius},${radius} 0 ${largeArc} 1 ${x2},${y2} Z`,
    };
  });

  return (
    <div className="chart-scroll">
      <svg
        viewBox={`0 0 380 ${height}`}
        style={{ width: "100%", maxWidth: 380, height: "auto", display: "block" }}
        role="img"
        aria-label={ariaLabel}
      >
        {slices.map((s) => (
          <g key={s.key}>
            {keys.length === 1 ? (
              <circle cx={cx} cy={cy} r={radius} fill={s.col}>
                <title>{`${s.key}: ${s.val}`}</title>
              </circle>
            ) : (
              <path d={s.path} fill={s.col}>
                <title>{`${s.key}: ${s.val}`}</title>
              </path>
            )}
            <rect
              x={186}
              y={15 + s.index * 22}
              width={11}
              height={11}
              rx={2}
              fill={s.col}
            />
            <text x={204} y={25 + s.index * 22}>
              <title>{`${s.key} (${s.val}, ${s.pct}%)`}</title>
              {`${s.shortLabel} (${s.val}, ${s.pct}%)`}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
