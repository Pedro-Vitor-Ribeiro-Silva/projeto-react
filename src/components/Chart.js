import React from 'react';

const W = 600;
const H = 200;
const PAD_L = 34;
const PAD_B = 18;
const PAD_T = 10;

/** Gráfico de wpm/raw por segundo, no estilo do resultado do Monkeytype. */
export default function Chart({ history }) {
  if (!history || history.length < 2) return null;

  const max = Math.max(10, ...history.map((h) => Math.max(h.wpm, h.raw)));
  const top = Math.ceil(max / 10) * 10;
  const n = history.length;

  const x = (i) => PAD_L + (i / (n - 1)) * (W - PAD_L - 8);
  const y = (v) => PAD_T + (1 - v / top) * (H - PAD_T - PAD_B);

  const line = (key) => history.map((h, i) => `${x(i)},${y(h[key])}`).join(' ');

  const gridValues = [0, top / 2, top];
  const ticks = history
    .map((h, i) => ({ h, i }))
    .filter(({ h }) => h.second % Math.max(1, Math.round(n / 8)) === 0);

  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {gridValues.map((v) => (
        <g key={v}>
          <line
            x1={PAD_L}
            x2={W - 8}
            y1={y(v)}
            y2={y(v)}
            className="grid"
            vectorEffect="non-scaling-stroke"
          />
          <text x={PAD_L - 8} y={y(v) + 4} className="axis" textAnchor="end">
            {Math.round(v)}
          </text>
        </g>
      ))}

      {ticks.map(({ h, i }) => (
        <text key={h.second} x={x(i)} y={H - 4} className="axis" textAnchor="middle">
          {h.second}
        </text>
      ))}

      <polyline
        className="raw-line"
        points={line('raw')}
        vectorEffect="non-scaling-stroke"
      />
      <polyline
        className="wpm-line"
        points={line('wpm')}
        vectorEffect="non-scaling-stroke"
      />

      {history.map((h, i) =>
        h.errors > 0 ? (
          <g key={h.second}>
            <line
              x1={x(i) - 4}
              y1={y(h.raw) - 4}
              x2={x(i) + 4}
              y2={y(h.raw) + 4}
              className="err-mark"
              vectorEffect="non-scaling-stroke"
            />
            <line
              x1={x(i) - 4}
              y1={y(h.raw) + 4}
              x2={x(i) + 4}
              y2={y(h.raw) - 4}
              className="err-mark"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ) : null
      )}
    </svg>
  );
}
