import type { DiagnosticAxisScore } from '../../src/diagnostic';

interface Props {
  axes: DiagnosticAxisScore[];
}

const CX = 160;
const CY = 140;
const R = 88;
const RINGS = [0.33, 0.66, 1];

function pointAt(index: number, total: number, radius: number): [number, number] {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius];
}

const polyPoints = (pts: [number, number][]) => pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/** Шестиугольный радар компетенций по результатам диагностики */
export function RadarChart({ axes }: Props) {
  const n = axes.length;
  // Минимальный радиус 10%, чтобы нулевая ось не схлопывала многоугольник в линию
  const valuePts = axes.map((a, i) => pointAt(i, n, R * Math.max(0.1, a.pct / 100)));
  const label = `Профиль компетенций: ${axes.map((a) => `${a.label} ${a.pct}%`).join(', ')}`;

  return (
    <svg className="radar" viewBox="0 0 320 280" role="img" aria-label={label}>
      {RINGS.map((ratio) => (
        <polygon
          key={ratio}
          className="radar__ring"
          points={polyPoints(axes.map((_, i) => pointAt(i, n, R * ratio)))}
        />
      ))}
      {axes.map((a, i) => {
        const [x, y] = pointAt(i, n, R);
        return <line key={a.id} className="radar__spoke" x1={CX} y1={CY} x2={x} y2={y} />;
      })}
      <polygon className="radar__area" points={polyPoints(valuePts)} />
      {valuePts.map(([x, y], i) => (
        <circle key={axes[i].id} className="radar__dot" cx={x} cy={y} r={4} />
      ))}
      {axes.map((a, i) => {
        const [x, y] = pointAt(i, n, R + 24);
        const anchor = Math.abs(x - CX) < 8 ? 'middle' : x > CX ? 'start' : 'end';
        const dy = y < CY - R * 0.7 ? -4 : y > CY + R * 0.7 ? 8 : 0;
        return (
          <g key={a.id} transform={`translate(${x.toFixed(1)}, ${(y + dy).toFixed(1)})`}>
            <text className="radar__label" textAnchor={anchor} y={0}>
              {a.shortLabel}
            </text>
            <text className="radar__pct" textAnchor={anchor} y={14}>
              {a.pct}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}
