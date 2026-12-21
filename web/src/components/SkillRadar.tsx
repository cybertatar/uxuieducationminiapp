import { useState } from 'react';
import type { DiagnosticAxisScore } from '../../../src/diagnostic';
import { haptic } from '../tg';

interface Props {
  axes: DiagnosticAxisScore[];
  tr: (ru: string, en: string) => string;
}

const CX = 150;
const CY = 150;
const R = 92;
const RINGS = [0.33, 0.66, 1];

function polar(index: number, total: number, radius: number): [number, number] {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total;
  return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius];
}

function levelBadge(axis: DiagnosticAxisScore, tr: (ru: string, en: string) => string) {
  if (axis.total === 0) return { label: tr('Не начато', 'Not started'), tone: 'muted' };
  if (axis.pct >= 80) return { label: tr('Уверенный', 'Strong'), tone: 'good' };
  if (axis.pct >= 50) return { label: tr('В процессе', 'Growing'), tone: 'mid' };
  return { label: tr('Зона роста', 'Needs focus'), tone: 'low' };
}

/** Интерактивный круговой радар навыков в стиле нативного iOS-клиента. */
export function SkillRadar({ axes, tr }: Props) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = axes[selectedIdx] ?? axes[0];
  const n = axes.length;

  const polygonPoints = axes
    .map((a, i) => {
      const ratio = a.total > 0 ? Math.max(0.14, a.pct / 100) : 0.1;
      const [x, y] = polar(i, n, R * ratio);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const badge = levelBadge(selected, tr);

  return (
    <div className="ios-radar">
      <div className="ios-radar__stage">
        <svg className="ios-radar__svg" viewBox="0 0 300 300" role="img" aria-label={tr('Радар навыков по 6 направлениям', '6-axis skill radar')}>
          <defs>
            <radialGradient id="ios-radar-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.22" />
              <stop offset="70%" stopColor="var(--accent)" stopOpacity="0.06" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Soft circular glow */}
          <circle cx={CX} cy={CY} r={R + 10} fill="url(#ios-radar-glow)" />

          {/* Concentric circular rings */}
          {RINGS.map((ratio, idx) => (
            <circle
              key={ratio}
              cx={CX}
              cy={CY}
              r={R * ratio}
              className={`ios-radar__ring ${idx < 2 ? 'is-dashed' : ''}`}
            />
          ))}

          {/* 6 spokes */}
          {axes.map((axis, i) => {
            const [x, y] = polar(i, n, R);
            const active = i === selectedIdx;
            return (
              <line
                key={axis.id}
                x1={CX}
                y1={CY}
                x2={x}
                y2={y}
                className={`ios-radar__spoke ${active ? 'is-active' : ''}`}
              />
            );
          })}

          {/* Filled skill polygon */}
          <polygon points={polygonPoints} className="ios-radar__area" />

          {/* Vertex dots */}
          {axes.map((axis, i) => {
            const ratio = axis.total > 0 ? Math.max(0.14, axis.pct / 100) : 0.1;
            const [x, y] = polar(i, n, R * ratio);
            const active = i === selectedIdx;
            return (
              <g key={axis.id}>
                {active && <circle cx={x} cy={y} r={8} className="ios-radar__dot-halo" />}
                <circle
                  cx={x}
                  cy={y}
                  r={active ? 4.5 : 3.5}
                  className={`ios-radar__dot ${active ? 'is-active' : ''}`}
                />
              </g>
            );
          })}
        </svg>

        {/* 6 interactive vertex pills */}
        {axes.map((axis, i) => {
          const active = i === selectedIdx;
          return (
            <button
              key={axis.id}
              type="button"
              className={`ios-radar__pill ios-radar__pill--${i} ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              onClick={() => {
                haptic.tap();
                setSelectedIdx(i);
              }}
            >
              <span className="ios-radar__pill-name">{axis.shortLabel}</span>
              <span className="ios-radar__pill-val">{axis.total > 0 ? `${axis.pct}%` : '—'}</span>
            </button>
          );
        })}
      </div>

      {/* Selected axis detail card */}
      <div className="ios-radar__detail">
        <div className="ios-radar__detail-top">
          <span className="ios-radar__detail-title">{selected.label}</span>
          <span className={`ios-radar__badge ios-radar__badge--${badge.tone}`}>{badge.label}</span>
        </div>
        <div className="ios-radar__detail-bar">
          <span style={{ width: `${selected.total > 0 ? selected.pct : 0}%` }} />
        </div>
        <div className="ios-radar__detail-meta">
          <span>
            {selected.total > 0
              ? tr(`Точность ${selected.pct}%`, `Accuracy ${selected.pct}%`)
              : tr('Пока нет ответов в этом направлении', 'No answers in this direction yet')}
          </span>
          {selected.total > 0 && (
            <span>
              {selected.correct}/{selected.total}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
