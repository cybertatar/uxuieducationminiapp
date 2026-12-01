import { useEffect, useMemo, useRef, useState } from 'react';
import { lessons, readingMinutes } from '../../../content/lessons';
import { trackById } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { searchLessons } from '../../../src/lesson-search';
import { Cat, type CatMood } from '../Cat';
import { plural } from '../format';
import { haptic } from '../tg';

const QUICK_QUERIES = ['Фиттс', 'контраст', 'автолейаут', 'модал', 'WCAG', 'JTBD', 'токены', 'метрики'];

const CAT_QUIPS = [
  'Не знаешь, что искать? Вот случайный урок из стопки 🐾',
  'Мур… а ты точно проверил контраст на кнопках?',
  'Один урок на 2 минуты — и ты уже на шаг ближе к Senior.',
  'Поймал в библиотеке кое-что полезное, загляни!',
  'Говорят, кто читает про 44 pt, реже промахивается пальцем.',
  'Кегль порылся на полках и притащил тебе вот это:',
];

function pickRandomLesson(read: Set<string>, excludeId?: string) {
  const unread = lessons.filter((l) => !read.has(l.id) && l.id !== excludeId);
  const pool = unread.length > 0 ? unread : lessons.filter((l) => l.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] ?? lessons[0];
}

interface Props {
  profile: Profile;
  query: string;
  onQuery: (q: string) => void;
  onLesson: (id: string, back?: 'home') => void;
}

/** Глобальный поиск по учебнику (открывается отдельной кнопкой поиска в таббаре, как в iOS HIG) */
export default function SearchTab({ profile, query, onQuery, onLesson }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const read = useMemo(() => new Set(profile.lessonsRead), [profile.lessonsRead]);
  const trimmed = query.trim();
  const hits = useMemo(() => (trimmed ? searchLessons(trimmed, lessons, trackById) : []), [trimmed]);
  const [lucky, setLucky] = useState(() => pickRandomLesson(read));
  const [quipIdx, setQuipIdx] = useState(0);
  const [mood, setMood] = useState<CatMood>('idle');

  const reroll = () => {
    haptic.tap();
    setLucky((prev) => pickRandomLesson(read, prev.id));
    setQuipIdx((i) => (i + 1) % CAT_QUIPS.length);
    setMood('happy');
  };

  const petCat = () => {
    haptic.tap();
    setQuipIdx((i) => (i + 1) % CAT_QUIPS.length);
    setMood((m) => (m === 'celebrate' ? 'happy' : 'celebrate'));
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <main className="screen search-tab">
      <h1 className="page-title search-tab__title">Поиск</h1>
      <div className="learn__search search-tab__bar">
        <svg className="learn__search-icon" viewBox="0 0 24 24" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          className="learn__search-input"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={`Поиск по ${lessons.length} урокам…`}
          aria-label="Поиск по учебнику"
        />
        {query && (
          <button type="button" className="learn__search-clear" onClick={() => onQuery('')} aria-label="Очистить поиск">
            ✕
          </button>
        )}
      </div>

      {trimmed ? (
        <section className="learn__results" aria-live="polite">
          <p className="hint section-hint">
            {hits.length > 0
              ? `${plural(hits.length, 'Найден', 'Найдено', 'Найдено')} ${hits.length} ${plural(hits.length, 'урок', 'урока', 'уроков')}`
              : 'Ничего не нашлось'}
          </p>
          {hits.length > 0 ? (
            <ol className="group learn__list">
              {hits.map(({ lesson: l, snippet }) => {
                const track = trackById.get(l.track)!;
                const isRead = read.has(l.id);
                return (
                  <li key={l.id}>
                    <button className="cell learn__item" onClick={() => onLesson(l.id, 'home')}>
                      <span className={`learn__num ${isRead ? 'is-read' : ''}`} aria-hidden>
                        {isRead ? '✓' : track.emoji}
                      </span>
                      <span className="learn__body">
                        <span className="learn__title">{l.title}</span>
                        <span className={snippet ? 'hint learn__snippet' : 'hint'}>{snippet ?? l.description}</span>
                        <span className="learn__meta">
                          {track.title} · {readingMinutes(l)} мин{isRead && <span className="visually-hidden">, прочитано</span>}
                        </span>
                      </span>
                      <span className="chevron" aria-hidden>
                        ›
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="card learn__search-empty">
              <p className="hint">Попробуй другое слово или термин — например: контраст, Фиттс, автолейаут, модал, WCAG.</p>
            </div>
          )}
        </section>
      ) : (
        <section className="search-tab__suggest">
          <p className="hint section-hint">Часто ищут</p>
          <div className="search-tab__chips">
            {QUICK_QUERIES.map((q) => (
              <button key={q} type="button" className="search-tab__chip" onClick={() => onQuery(q)}>
                {q}
              </button>
            ))}
          </div>

          <div className="card search-lucky">
            <div className="search-lucky__head">
              <button type="button" className="search-lucky__cat" onClick={petCat} aria-label="Погладить Кегля">
                <Cat mood={mood} size={64} />
              </button>
              <p className="search-lucky__bubble">{CAT_QUIPS[quipIdx]}</p>
            </div>
            <button type="button" className="search-lucky__lesson" onClick={() => onLesson(lucky.id, 'home')}>
              <span className="search-lucky__emoji" aria-hidden>
                {trackById.get(lucky.track)!.emoji}
              </span>
              <span className="search-lucky__body">
                <span className="search-lucky__title">{lucky.title}</span>
                <span className="hint">
                  {trackById.get(lucky.track)!.title} · {readingMinutes(lucky)} мин
                </span>
              </span>
              <span className="chevron" aria-hidden>
                ›
              </span>
            </button>
            <button type="button" className="link search-lucky__reroll" onClick={reroll}>
              🎲 Другой случайный урок
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
