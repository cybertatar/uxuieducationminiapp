import { useMemo } from 'react';
import { lessons, readingMinutes } from '../../../content/lessons';
import { sections, trackById, type SectionId, type TrackId } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { searchLessons } from '../../../src/lesson-search';
import { plural } from '../format';
import { SectionPager } from '../SectionPager';

/** Разделы учебника — те, где у тем есть уроки; темы внутри раздела — в порядке списка тем */
const learnSections = sections
  .map((s) => ({ id: s.id, title: s.title, tracks: s.tracks.filter((t) => lessons.some((l) => l.track === t)) }))
  .filter((s) => s.tracks.length > 0);

interface Props {
  profile: Profile;
  learnSection: SectionId;
  onLearnSection: (section: SectionId) => void;
  learnQuery: string;
  onLearnQuery: (query: string) => void;
  onLearnTrack: (track: TrackId) => void;
  onLesson: (id: string, back?: 'home') => void;
}

/** Учебник: поиск по всем урокам + пилюли разделов; тап открывает тему или найденный урок */
export default function LearnTab({
  profile,
  learnSection,
  onLearnSection,
  learnQuery,
  onLearnQuery,
  onLearnTrack,
  onLesson,
}: Props) {
  const read = useMemo(() => new Set(profile.lessonsRead), [profile.lessonsRead]);
  const trimmed = learnQuery.trim();
  const hits = useMemo(() => (trimmed ? searchLessons(trimmed, lessons, trackById) : []), [trimmed]);

  return (
    <main className="screen screen--tracks">
      <h1 className="visually-hidden">Учебник</h1>
      <div className="learn__search">
        <svg className="learn__search-icon" viewBox="0 0 24 24" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <input
          type="search"
          className="learn__search-input"
          value={learnQuery}
          onChange={(e) => onLearnQuery(e.target.value)}
          placeholder={`Поиск по ${lessons.length} урокам…`}
          aria-label="Поиск по учебнику"
        />
        {learnQuery && (
          <button type="button" className="learn__search-clear" onClick={() => onLearnQuery('')} aria-label="Очистить поиск">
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
        <SectionPager
          label="Разделы учебника"
          idPrefix="learn"
          items={learnSections}
          active={learnSection}
          onChange={onLearnSection}
          renderPage={(id) => {
            const section = learnSections.find((s) => s.id === id)!;
            const total = lessons.filter((l) => section.tracks.includes(l.track)).length;
            return (
              <>
                <p className="hint section-hint">
                  {section.tracks.length} {plural(section.tracks.length, 'тема', 'темы', 'тем')} · {total} {plural(total, 'урок', 'урока', 'уроков')}
                </p>
                <div className="learn__topics">
                  {section.tracks.map((t) => {
                    const track = trackById.get(t)!;
                    const list = lessons.filter((l) => l.track === t);
                    const done = list.filter((l) => read.has(l.id)).length;
                    const pct = Math.round((done / list.length) * 100);
                    return (
                      <button key={t} className="card learn__topic" onClick={() => onLearnTrack(t)}>
                        <span className="learn__emoji" aria-hidden>
                          {track.emoji}
                        </span>
                        <span className="learn__body">
                          <span className="learn__title">{track.title}</span>
                          <span className="hint">
                            {list.length} {plural(list.length, 'урок', 'урока', 'уроков')} · {done === list.length ? 'все прочитаны' : `прочитано ${done}`}
                          </span>
                          <span className="progress learn__progress" role="progressbar" aria-label="Прочитано уроков" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                            <span className="progress__fill" style={{ width: `${pct}%` }} />
                          </span>
                        </span>
                        <span className="chevron" aria-hidden>
                          ›
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="hint learn__note">
                  Уроки — пересказ статей NN/g, Laws of UX, Apple, Google, W3C и справки Figma простыми словами. После каждого — три вопроса, чтобы закрепить.
                </p>
              </>
            );
          }}
        />
      )}
    </main>
  );
}
