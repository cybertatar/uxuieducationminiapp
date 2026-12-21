import { useMemo, useState } from 'react';
import type { ChoiceQuestion, HotspotQuestion, ImageChoiceQuestion, MatchQuestion, MultiQuestion, OrderQuestion, SliderQuestion, SpotQuestion } from '../../../content/meta';
import { useLanguage } from '../i18n';
import { illustrations } from '../illustrations';
import { haptic } from '../tg';
import { Wireframe } from '../Wireframe';

/**
 * Ответ пользователя: индекс варианта, для «тапни на проблему» ещё и точка тапа.
 * picks и marks не влияют на проверку: их видит автор, если человек сообщит о проблеме с вопросом.
 */
export interface Answer {
  option: number;
  point?: [number, number];
  /** «По порядку» — исходные индексы в порядке человека, «выбери все» — отмеченные */
  picks?: number[];
  /** «Найди все проблемы» — поставленные метки */
  marks?: [number, number][];
}

interface Props<Q> {
  q: Q;
  answer: Answer | null;
  checked: boolean;
  /** null — ответ ещё не собран целиком (не все шаги расставлены, не все проблемы отмечены) */
  onAnswer: (a: Answer | null) => void;
}

/** Ответ механик, где верность считает приложение: 0 — верно, 1 — нет */
const verdict = (ok: boolean, details: Omit<Answer, 'option'> = {}): Answer => ({ option: ok ? 0 : 1, ...details });

function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Перемешиваем варианты, чтобы правильный не был всегда первым. Возвращаем исходные индексы. */
const useOrder = (length: number, key: string) => useMemo(() => shuffle(Array.from({ length }, (_, i) => i)), [length, key]);

function optionState(orig: number, correct: number, answer: Answer | null, checked: boolean) {
  const chosen = answer?.option === orig;
  if (!checked) return chosen ? 'is-selected' : '';
  if (orig === correct) return 'is-correct';
  return chosen ? 'is-wrong' : 'is-dimmed';
}

const Mark = ({ state }: { state: string }) => (
  <span className="option__mark" aria-hidden>
    {state === 'is-correct' ? '✓' : state === 'is-wrong' ? '✕' : ''}
  </span>
);

export function ChoiceAnswers({ q, answer, checked, onAnswer }: Props<ChoiceQuestion>) {
  const order = useOrder(q.options.length, q.id);
  return (
    <div className="options" role="radiogroup">
      {order.map((orig) => {
        const state = optionState(orig, q.correct, answer, checked);
        return (
          <button
            key={orig}
            role="radio"
            aria-checked={answer?.option === orig}
            className={`option ${state}`}
            disabled={checked}
            onClick={() => {
              haptic.tap();
              onAnswer({ option: orig });
            }}
          >
            <Mark state={state} />
            <span>{q.options[orig]}</span>
          </button>
        );
      })}
    </div>
  );
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function ImageAnswers({ q, answer, checked, onAnswer }: Props<ImageChoiceQuestion>) {
  const order = useOrder(q.options.length, q.id);
  const ab = q.options.length === 2;
  return (
    <div className={`image-options ${ab ? 'image-options--ab' : ''}`} role="radiogroup">
      {order.map((orig, i) => {
        const state = optionState(orig, q.correct, answer, checked);
        const name = q.options[orig];
        return (
          <button
            key={orig}
            role="radio"
            aria-checked={answer?.option === orig}
            aria-label={`Вариант ${LETTERS[i]}: ${illustrations[name]?.alt ?? ''}`}
            className={`image-option ${state}`}
            disabled={checked}
            onClick={() => {
              haptic.tap();
              onAnswer({ option: orig });
            }}
          >
            <span className="image-option__label">
              {state === 'is-correct' ? '✓' : state === 'is-wrong' ? '✕' : LETTERS[i]}
            </span>
            <Wireframe name={name} />
          </button>
        );
      })}
    </div>
  );
}

/** Запас в единицах viewBox вокруг зоны, чтобы не требовать снайперской точности */
const HIT_PADDING = 10;

type Point = [number, number];
type Zone = [number, number, number, number];

const inZone = ([x, y]: Point, [zx, zy, zw, zh]: Zone) =>
  x >= zx - HIT_PADDING && x <= zx + zw + HIT_PADDING && y >= zy - HIT_PADDING && y <= zy + zh + HIT_PADDING;

const pct = (v: number, total: number) => `${(v / total) * 100}%`;

/** Точка тапа в координатах viewBox картинки */
function tapPoint(e: React.MouseEvent<HTMLDivElement>, w: number, h: number): Point {
  const r = e.currentTarget.querySelector('.wf')!.getBoundingClientRect();
  return [((e.clientX - r.left) / r.width) * w, ((e.clientY - r.top) / r.height) * h];
}

const zoneStyle = ([zx, zy, zw, zh]: Zone, w: number, h: number) => ({ left: pct(zx, w), top: pct(zy, h), width: pct(zw, w), height: pct(zh, h) });

export function HotspotAnswer({ q, answer, checked, onAnswer }: Props<HotspotQuestion>) {
  const { tr } = useLanguage();
  const ill = illustrations[q.image];
  const zone = ill.zones![q.zone];

  const tap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (checked) return;
    const point = tapPoint(e, ill.w, ill.h);
    haptic.tap();
    onAnswer({ option: inZone(point, zone) ? 0 : 1, point });
  };

  const markerState = checked ? (answer?.option === 0 ? 'is-correct' : 'is-wrong') : '';

  return (
    <div className="hotspot-wrap">
      <div className={`hotspot ${checked ? 'is-checked' : ''}`} onClick={tap}>
        <Wireframe name={q.image} />
        <div className="hotspot__layer">
        {checked && (
          <div className="hotspot__zone" style={zoneStyle(zone, ill.w, ill.h)} />
        )}
        {answer?.point && (
          <span
            className={`hotspot__marker ${markerState}`}
            style={{ left: pct(answer.point[0], ill.w), top: pct(answer.point[1], ill.h) }}
          />
        )}
        </div>
      </div>
      <p className="hint hotspot__hint">
        {checked
          ? tr('Проблемная зона обведена', 'Problem area highlighted')
          : answer
            ? tr('Можно тапнуть в другое место', 'You can tap another spot')
            : tr('👆 Тапни прямо на картинку', '👆 Tap directly on the mockup')}
      </p>
    </div>
  );
}

/**
 * «Расставь по порядку»: варианты стоят на месте, а тапы раздают им номера 1, 2, 3…
 * Тап по пронумерованному снимает номер, следующие сдвигаются. Так не нужен drag-and-drop, который в Telegram конфликтует со свайпом.
 */
export function OrderAnswers({ q, checked, onAnswer }: Props<OrderQuestion>) {
  const { tr } = useLanguage();
  const order = useOrder(q.items.length, q.id);
  const [picks, setPicks] = useState<number[]>([]);

  const toggle = (orig: number) => {
    haptic.tap();
    const next = picks.includes(orig) ? picks.filter((p) => p !== orig) : [...picks, orig];
    setPicks(next);
    onAnswer(next.length === q.items.length ? verdict(next.every((p, i) => p === i), { picks: next }) : null);
  };

  return (
    <div className="options">
      <p className="hint answers__hint">
        {checked
          ? tr('Справа показан верный номер, если порядок не совпал', 'Correct position is shown on the right if order differs')
          : tr('Нажимай по порядку: 1, 2, 3… Ещё один тап снимет номер', 'Tap in order: 1, 2, 3… Tap again to clear')}
      </p>
      {order.map((orig) => {
        const n = picks.indexOf(orig);
        const state = checked ? (n === orig ? 'is-correct' : 'is-wrong') : n >= 0 ? 'is-selected' : '';
        return (
          <button key={orig} className={`option option--order ${state}`} disabled={checked} onClick={() => toggle(orig)}>
            <span className="option__mark option__mark--num" aria-hidden>
              {n >= 0 ? n + 1 : ''}
            </span>
            <span>{q.items[orig]}</span>
            {checked && n !== orig && <span className="option__place">{tr(`${orig + 1}-й`, `#${orig + 1}`)}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** «Выбери все верные»: после проверки пропущенные верные варианты подсвечиваются отдельно. */
export function MultiAnswers({ q, checked, onAnswer }: Props<MultiQuestion>) {
  const { tr } = useLanguage();
  const order = useOrder(q.options.length, q.id);
  const [chosen, setChosen] = useState<number[]>([]);

  const toggle = (orig: number) => {
    haptic.tap();
    const next = chosen.includes(orig) ? chosen.filter((c) => c !== orig) : [...chosen, orig];
    setChosen(next);
    const exact = next.length === q.correct.length && next.every((c) => q.correct.includes(c));
    onAnswer(next.length ? verdict(exact, { picks: next }) : null);
  };

  const stateOf = (orig: number) => {
    const on = chosen.includes(orig);
    if (!checked) return on ? 'is-selected' : '';
    if (q.correct.includes(orig)) return on ? 'is-correct' : 'is-missed';
    return on ? 'is-wrong' : 'is-dimmed';
  };

  return (
    <>
      <p className="hint answers__hint">
        {checked
          ? tr('Пунктиром отмечены верные варианты без галочки', 'Dashed items show missed correct options')
          : tr('Отметь все подходящие варианты', 'Select all that apply')}
      </p>
      <div className={q.images ? 'image-options' : 'options'} role="group">
        {order.map((orig, i) => {
          const state = stateOf(orig);
          const on = chosen.includes(orig);
          const mark = state === 'is-correct' ? '✓' : state === 'is-wrong' ? '✕' : '';
          return q.images ? (
            <button
              key={orig}
              role="checkbox"
              aria-checked={on}
              aria-label={`Вариант ${LETTERS[i]}: ${illustrations[q.options[orig]]?.alt ?? ''}`}
              className={`image-option image-option--multi ${state}`}
              disabled={checked}
              onClick={() => toggle(orig)}
            >
              <span className="image-option__label">{mark || (on ? '✓' : LETTERS[i])}</span>
              <Wireframe name={q.options[orig]} />
            </button>
          ) : (
            <button key={orig} role="checkbox" aria-checked={on} className={`option option--multi ${state}`} disabled={checked} onClick={() => toggle(orig)}>
              <span className="option__mark option__mark--box" aria-hidden>
                {mark || (on ? '✓' : '')}
              </span>
              <span>{q.options[orig]}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

/** Метка ближе этого расстояния к уже поставленной — тап снимает её, а не ставит новую */
const MARKER_RADIUS = 14;

/** «Найди все проблемы»: ставишь столько меток, сколько проблем, затем проверка. */
export function SpotAnswer({ q, checked, onAnswer }: Props<SpotQuestion>) {
  const { tr } = useLanguage();
  const ill = illustrations[q.image];
  const zones = q.zones.map((z) => ill.zones![z]);
  const [marks, setMarks] = useState<Point[]>([]);

  const tap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (checked) return;
    const p = tapPoint(e, ill.w, ill.h);
    const near = marks.findIndex(([x, y]) => Math.hypot(x - p[0], y - p[1]) < MARKER_RADIUS);
    if (near < 0 && marks.length === zones.length) {
      haptic.error();
      return;
    }
    haptic.tap();
    const next = near >= 0 ? marks.filter((_, i) => i !== near) : [...marks, p];
    setMarks(next);
    onAnswer(next.length === zones.length ? verdict(zones.every((z) => next.some((m) => inZone(m, z))), { marks: next }) : null);
  };

  const missed = zones.filter((z) => !marks.some((m) => inZone(m, z))).length;
  const hint = checked
    ? missed
      ? tr('Верные места обведены, пунктиром отмечены пропущенные', 'Correct spots circled, missed ones dashed')
      : tr('Все проблемы найдены!', 'All issues found!')
    : marks.length === zones.length
      ? tr('Все метки на месте. Тап по метке уберёт её', 'All pins placed. Tap a pin to remove it')
      : tr(`👆 Тапни на каждое место: отмечено ${marks.length} из ${zones.length}`, `👆 Tap each issue: ${marks.length} of ${zones.length} marked`);

  return (
    <div className="hotspot-wrap">
      <div className={`hotspot ${checked ? 'is-checked' : ''}`} onClick={tap}>
        <Wireframe name={q.image} />
        <div className="hotspot__layer">
          {checked &&
            zones.map((z, i) => (
              <div key={i} className={`hotspot__zone hotspot__zone--multi ${marks.some((m) => inZone(m, z)) ? '' : 'is-missed'}`} style={zoneStyle(z, ill.w, ill.h)} />
            ))}
          {marks.map((m, i) => (
            <span
              key={i}
              className={`hotspot__marker ${checked ? (zones.some((z) => inZone(m, z)) ? 'is-correct' : 'is-wrong') : ''}`}
              style={{ left: pct(m[0], ill.w), top: pct(m[1], ill.h) }}
            />
          ))}
        </div>
      </div>
      <p className="hint hotspot__hint">{hint}</p>
    </div>
  );
}


const formatValue = (v: number, unit: string) => `${Number.isInteger(v) ? v : Number(v.toFixed(2))}${unit}`;

/** «Слайдер»: пользователь выставляет значение на шкале; попадание в target ± tolerance считается верным */
export function SliderAnswer({ q, answer, checked, onAnswer }: Props<SliderQuestion>) {
  const { tr } = useLanguage();
  const initial = Math.round((q.min + q.max) / 2 / q.step) * q.step;
  const [value, setValue] = useState(initial);
  const touched = answer !== null;
  const ok = Math.abs(value - q.target) <= q.tolerance + 1e-9;

  const update = (next: number) => {
    if (checked) return;
    setValue(next);
    haptic.tap();
    onAnswer(verdict(Math.abs(next - q.target) <= q.tolerance + 1e-9, { picks: [next] }));
  };

  const range = q.max - q.min;
  const targetLeft = Math.max(0, ((q.target - q.tolerance - q.min) / range) * 100);
  const targetWidth = Math.min(100 - targetLeft, ((Math.max(q.tolerance * 2, q.step) / range) * 100));

  return (
    <div className="card slider-q">
      <div className={`slider-q__value ${checked ? (ok ? 'is-correct' : 'is-wrong') : touched ? 'is-active' : ''}`}>
        {formatValue(value, q.unit)}
      </div>
      <div className="slider-q__track-wrap">
        {checked && <span className="slider-q__target-band" style={{ left: `${targetLeft}%`, width: `${targetWidth}%` }} aria-hidden />}
        <input
          type="range"
          className="slider-q__input"
          min={q.min}
          max={q.max}
          step={q.step}
          value={value}
          disabled={checked}
          aria-label={tr('Выбери значение на шкале', 'Pick a value on the scale')}
          onChange={(e) => update(Number(e.target.value))}
        />
      </div>
      <div className="slider-q__bounds hint">
        <span>{formatValue(q.min, q.unit)}</span>
        <span>{formatValue(q.max, q.unit)}</span>
      </div>
      <p className="hint slider-q__hint">
        {checked
          ? ok
            ? tr(`Точно в цель! Эталон: ${formatValue(q.target, q.unit)}`, `Spot on! Target: ${formatValue(q.target, q.unit)}`)
            : tr(
                `Эталон: ${formatValue(q.target, q.unit)}${q.tolerance > 0 ? ` (допуск ±${q.tolerance})` : ''}`,
                `Target: ${formatValue(q.target, q.unit)}${q.tolerance > 0 ? ` (±${q.tolerance})` : ''}`,
              )
          : touched
            ? tr('Можно подправить ползунок или нажать «Проверить»', 'Adjust the slider or tap Check')
            : tr('Сдвинь ползунок на нужное значение', 'Move the slider to the right value')}
      </p>
    </div>
  );
}

/** «Сопоставь пары»: тап по левой карточке, затем по правой связывает их общим номером */
export function MatchAnswer({ q, checked, onAnswer }: Props<MatchQuestion>) {
  const { tr } = useLanguage();
  const rightOrder = useOrder(q.pairs.length, q.id);
  const [activeLeft, setActiveLeft] = useState<number | null>(0);
  // Map<leftIndex, rightOrigIndex>
  const [links, setLinks] = useState<Map<number, number>>(() => new Map());

  const pairOfRight = (rOrig: number): number | undefined => {
    for (const [l, r] of links.entries()) if (r === rOrig) return l;
    return undefined;
  };

  const emit = (next: Map<number, number>) => {
    if (next.size < q.pairs.length) {
      onAnswer(null);
      return;
    }
    const picks = q.pairs.map((_, l) => next.get(l)!);
    const ok = picks.every((r, l) => r === l);
    onAnswer(verdict(ok, { picks }));
  };

  const tapLeft = (l: number) => {
    if (checked) return;
    haptic.tap();
    if (links.has(l) && activeLeft !== l) {
      const next = new Map(links);
      next.delete(l);
      setLinks(next);
      setActiveLeft(l);
      emit(next);
      return;
    }
    setActiveLeft(l);
  };

  const tapRight = (rOrig: number) => {
    if (checked) return;
    haptic.tap();
    const existingLeft = pairOfRight(rOrig);
    if (activeLeft === null) {
      if (existingLeft !== undefined) {
        const next = new Map(links);
        next.delete(existingLeft);
        setLinks(next);
        setActiveLeft(existingLeft);
        emit(next);
      }
      return;
    }
    const next = new Map(links);
    if (existingLeft !== undefined) next.delete(existingLeft);
    next.set(activeLeft, rOrig);
    setLinks(next);
    const nextUnpaired = q.pairs.findIndex((_, i) => !next.has(i));
    setActiveLeft(nextUnpaired === -1 ? null : nextUnpaired);
    emit(next);
  };

  return (
    <div className="match-q">
      <div className="match-q__cols">
        <div className="match-q__col">
          {q.pairs.map(([left], l) => {
            const paired = links.get(l);
            const state = checked
              ? paired === l
                ? 'is-correct'
                : 'is-wrong'
              : activeLeft === l
                ? 'is-active'
                : paired !== undefined
                  ? 'is-paired'
                  : '';
            return (
              <button key={l} type="button" className={`match-q__item ${state}`} disabled={checked} onClick={() => tapLeft(l)}>
                <span className="match-q__num">{l + 1}</span>
                <span>{left}</span>
              </button>
            );
          })}
        </div>
        <div className="match-q__col">
          {rightOrder.map((rOrig) => {
            const leftIdx = pairOfRight(rOrig);
            const state = checked
              ? leftIdx === rOrig
                ? 'is-correct'
                : 'is-wrong'
              : leftIdx !== undefined
                ? 'is-paired'
                : '';
            return (
              <button key={rOrig} type="button" className={`match-q__item ${state}`} disabled={checked} onClick={() => tapRight(rOrig)}>
                <span className="match-q__num">{leftIdx !== undefined ? leftIdx + 1 : '·'}</span>
                <span>{q.pairs[rOrig][1]}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="hint match-q__hint">
        {checked
          ? tr('Зелёные пары совпали, красные с ошибкой', 'Green pairs match, red ones do not')
          : links.size === q.pairs.length
            ? tr('Все пары собраны, можно проверять', 'All pairs matched, ready to check')
            : tr(
                `Выбери пару слева и справа: собрано ${links.size} из ${q.pairs.length}`,
                `Match left and right items: ${links.size} of ${q.pairs.length} paired`,
              )}
      </p>
    </div>
  );
}
