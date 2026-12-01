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
  'Мур! Порылся на полках и притащил тебе урок 🐾',
  'Эй, я не спал, я проверял контраст закрытыми глазами…',
  'Ладно-ладно, вот классный урок на пару минут:',
  'Кто гладит Кегля — у того макеты принимают с первого раза ✨',
  'Муррр… держи ещё один, свеженький с верхней полки:',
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
  const [pets, setPets] = useState(0);
  const awake = pets > 0;
  const mood: CatMood = !awake ? 'sleep' : pets % 3 === 0 ? 'celebrate' : 'happy';

  const wakeOrPet = () => {
    haptic.tap();
    setPets((n) => n + 1);
    setLucky((prev) => pickRandomLesson(read, prev.id));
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

          <div className={`search-nap ${awake ? 'is-awake' : ''}`}>
            <button
              type="button"
              className="search-nap__cat"
              onClick={wakeOrPet}
              aria-label={awake ? 'Погладить Кегля и получить другой урок' : 'Разбудить Кегля'}
            >
              {!awake ? (
                <span className="search-nap__zzz" aria-hidden>
                  <span>z</span>
                  <span>z</span>
                  <span>Z</span>
                </span>
              ) : (
                <span key={pets} className="search-nap__sparks" aria-hidden>
                  ✨
                </span>
              )}
              <Cat mood={mood} size={96} />
            </button>

            <p className="search-nap__caption hint">
              {awake
                ? CAT_QUIPS[(pets - 1) % CAT_QUIPS.length]
                : `Кегль дремлет среди ${lessons.length} уроков · тапни, чтобы разбудить`}
            </p>

            {awake && (
              <div className="search-nap__gift">
                <button type="button" className="search-nap__pill" onClick={() => onLesson(lucky.id, 'home')}>
                  <span aria-hidden>{trackById.get(lucky.track)!.emoji}</span>
                  <span className="search-nap__pill-title">{lucky.title}</span>
                  <span className="hint nowrap">{readingMinutes(lucky)} мин ›</span>
                </button>
                {pets >= 2 && <span className="search-nap__purr hint">мур ×{pets} 🐾</span>}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
