import { useEffect, useMemo, useRef, useState } from 'react';
import { lessons, readingMinutes } from '../../../content/lessons';
import { trackById } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { searchLessons } from '../../../src/lesson-search';
import { Cat, type CatMood } from '../Cat';
import { useEnContent } from '../enContent';
import { plural } from '../format';
import { useLanguage } from '../i18n';
import { haptic } from '../tg';

const QUICK_QUERIES_RU = ['Фиттс', 'контраст', 'автолейаут', 'модал', 'WCAG', 'JTBD', 'токены', 'метрики'];
const QUICK_QUERIES_EN = ['Fitts', 'contrast', 'auto layout', 'modal', 'WCAG', 'JTBD', 'tokens', 'metrics'];

const CAT_QUIPS_RU = [
  'Мур! Порылся на полках и притащил тебе урок 🐾',
  'Эй, я не спал, я проверял контраст закрытыми глазами…',
  'Ладно-ладно, вот классный урок на пару минут:',
  'Кто гладит Кегля, у того макеты принимают с первого раза ✨',
  'Муррр… держи ещё один, свеженький с верхней полки:',
];

const CAT_QUIPS_EN = [
  'Purr! Found a great lesson on the shelf for you 🐾',
  'Hey, I was not napping, I was checking contrast with my eyes closed…',
  'Alright, here is a crisp 2-minute lesson:',
  'Pet Kegle and your mockups get approved on the first review ✨',
  'Purrr… here is another fresh one from the top shelf:',
];

function pickRandomLesson(poolAll: typeof lessons, read: Set<string>, excludeId?: string) {
  const unread = poolAll.filter((l) => !read.has(l.id) && l.id !== excludeId);
  const pool = unread.length > 0 ? unread : poolAll.filter((l) => l.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] ?? poolAll[0];
}

interface Props {
  profile: Profile;
  query: string;
  onQuery: (q: string) => void;
  onLesson: (id: string, back?: 'home') => void;
}

/** Глобальный поиск по учебнику (открывается отдельной кнопкой поиска в таббаре, как в iOS HIG) */
export default function SearchTab({ profile, query, onQuery, onLesson }: Props) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const activeLessons = en?.allLessons ?? lessons;
  const activeTracks = en?.tracks ?? trackById;

  const inputRef = useRef<HTMLInputElement>(null);
  const read = useMemo(() => new Set(profile.lessonsRead), [profile.lessonsRead]);
  const trimmed = query.trim();
  const hits = useMemo(
    () => (trimmed ? searchLessons(trimmed, activeLessons, activeTracks) : []),
    [trimmed, activeLessons, activeTracks],
  );
  const [luckyId, setLuckyId] = useState(() => pickRandomLesson(lessons, read).id);
  const lucky = useMemo(
    () => activeLessons.find((l) => l.id === luckyId) ?? activeLessons[0],
    [activeLessons, luckyId],
  );
  const [pets, setPets] = useState(0);
  const awake = pets > 0;
  const mood: CatMood = !awake ? 'sleep' : pets % 3 === 0 ? 'celebrate' : 'happy';

  const quickQueries = lang === 'en' ? QUICK_QUERIES_EN : QUICK_QUERIES_RU;
  const catQuips = lang === 'en' ? CAT_QUIPS_EN : CAT_QUIPS_RU;

  const wakeOrPet = () => {
    haptic.tap();
    setPets((n) => n + 1);
    setLuckyId((prevId) => pickRandomLesson(activeLessons, read, prevId).id);
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <main className="screen search-tab">
      <h1 className="page-title search-tab__title">{tr('Поиск', 'Search')}</h1>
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
          placeholder={tr(`Поиск по ${activeLessons.length} урокам…`, `Search ${activeLessons.length} lessons…`)}
          aria-label={tr('Поиск по учебнику', 'Search handbook')}
        />
        {query && (
          <button
            type="button"
            className="learn__search-clear"
            onClick={() => onQuery('')}
            aria-label={tr('Очистить поиск', 'Clear search')}
          >
            ✕
          </button>
        )}
      </div>

      {trimmed ? (
        <section className="learn__results" aria-live="polite">
          <p className="hint section-hint">
            {hits.length > 0
              ? tr(
                  `${plural(hits.length, 'Найден', 'Найдено', 'Найдено')} ${hits.length} ${plural(hits.length, 'урок', 'урока', 'уроков')}`,
                  `Found ${hits.length} ${hits.length === 1 ? 'lesson' : 'lessons'}`,
                )
              : tr('Ничего не нашлось', 'Nothing found')}
          </p>
          {hits.length > 0 ? (
            <ol className="group learn__list">
              {hits.map(({ lesson: l, snippet }) => {
                const track = activeTracks.get(l.track) ?? trackById.get(l.track)!;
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
                          {track.title}, {readingMinutes(l)} {tr('мин', 'min')}
                          {isRead && <span className="visually-hidden">{tr(', прочитано', ', read')}</span>}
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
              <p className="hint">
                {tr(
                  'Попробуй другое слово или термин: контраст, Фиттс, автолейаут, модал, WCAG.',
                  'Try another keyword: contrast, Fitts, auto layout, modal, WCAG.',
                )}
              </p>
            </div>
          )}
        </section>
      ) : (
        <section className="search-tab__suggest">
          <p className="hint section-hint">{tr('Часто ищут', 'Popular searches')}</p>
          <div className="search-tab__chips">
            {quickQueries.map((q) => (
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
              aria-label={
                awake
                  ? tr('Погладить Кегля и получить другой урок', 'Pet Kegle for another lesson')
                  : tr('Разбудить Кегля', 'Wake Kegle up')
              }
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
                ? catQuips[(pets - 1) % catQuips.length]
                : tr(
                    `Кегль дремлет среди ${activeLessons.length} уроков, тапни чтобы разбудить`,
                    `Kegle is napping among ${activeLessons.length} lessons, tap to wake`,
                  )}
            </p>

            {awake && (
              <div className="search-nap__gift">
                <button type="button" className="search-nap__pill" onClick={() => onLesson(lucky.id, 'home')}>
                  <span aria-hidden>{(activeTracks.get(lucky.track) ?? trackById.get(lucky.track)!).emoji}</span>
                  <span className="search-nap__pill-title">{lucky.title}</span>
                  <span className="hint nowrap">
                    {readingMinutes(lucky)} {tr('мин', 'min')} ›
                  </span>
                </button>
                {pets >= 2 && (
                  <span className="search-nap__purr hint">
                    {tr('мур', 'purr')} ×{pets} 🐾
                  </span>
                )}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
