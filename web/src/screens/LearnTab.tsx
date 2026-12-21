import { Fragment, useEffect, useMemo, useState } from 'react';
import { lessons, readingMinutes } from '../../../content/lessons';
import { sections, trackById, type SectionId, type TrackId } from '../../../content/meta';
import type { Profile } from '../../../src/api-types';
import { nextRoadmapLesson, ROADMAP_STAGES } from '../../../src/roadmap';
import { useEnContent } from '../enContent';
import { plural } from '../format';
import { useLanguage } from '../i18n';
import { SectionPager } from '../SectionPager';

type LearnView = 'roadmap' | 'sections';

const VIEW_KEY = 'learn-view';
function loadView(): LearnView {
  try {
    return localStorage.getItem(VIEW_KEY) === 'sections' ? 'sections' : 'roadmap';
  } catch {
    return 'roadmap';
  }
}

/** Разделы учебника — те, где у тем есть уроки; темы внутри раздела — в порядке списка тем */
const learnSections = sections
  .map((s) => ({ id: s.id, title: s.title, tracks: s.tracks.filter((t) => lessons.some((l) => l.track === t)) }))
  .filter((s) => s.tracks.length > 0);

interface Props {
  profile: Profile;
  learnSection: SectionId;
  onLearnSection: (section: SectionId) => void;
  focusStageId?: string | null;
  onClearFocusStage?: () => void;
  onLearnTrack: (track: TrackId) => void;
  onLesson: (id: string, back?: 'home') => void;
}

/** Учебник: чистый переключатель «Маршрут / По разделам» (поиск вынесен в таббар по iOS HIG) */
export default function LearnTab({
  profile,
  learnSection,
  onLearnSection,
  focusStageId,
  onClearFocusStage,
  onLearnTrack,
  onLesson,
}: Props) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const [view, setView] = useState<LearnView>(() => (focusStageId ? 'roadmap' : loadView()));
  const read = useMemo(() => new Set(profile.lessonsRead), [profile.lessonsRead]);
  const localizedSections = useMemo(
    () => learnSections.map((s) => ({ ...s, title: en?.sections.get(s.id)?.title ?? s.title })),
    [en],
  );

  useEffect(() => {
    if (!focusStageId) return;
    setView('roadmap');
    const id = requestAnimationFrame(() => {
      document.getElementById(`stage-${focusStageId}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      onClearFocusStage?.();
    });
    return () => cancelAnimationFrame(id);
  }, [focusStageId, onClearFocusStage]);

  const switchView = (next: LearnView) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // ignore
    }
  };

  return (
    <main className={view === 'sections' ? 'screen screen--tracks' : 'screen learn-screen'}>
      <h1 className="visually-hidden">{tr('Учебник', 'Handbook')}</h1>
      <div className="learn__switch" role="tablist" aria-label={tr('Вид учебника', 'Handbook view')}>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'roadmap'}
          className={`learn__switch-btn ${view === 'roadmap' ? 'is-active' : ''}`}
          onClick={() => switchView('roadmap')}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <circle cx="6.5" cy="6" r="2.5" />
            <circle cx="17.5" cy="12" r="2.5" />
            <circle cx="6.5" cy="18" r="2.5" />
            <path d="M9 6h3.5a2.5 2.5 0 0 1 2.5 2.5V12M15 12v3.5A2.5 2.5 0 0 1 12.5 18H9" />
          </svg>
          <span>{tr('Маршрут', 'Roadmap')}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'sections'}
          className={`learn__switch-btn ${view === 'sections' ? 'is-active' : ''}`}
          onClick={() => switchView('sections')}
        >
          <svg viewBox="0 0 24 24" aria-hidden>
            <rect x="3.5" y="4" width="7" height="7" rx="2" />
            <rect x="13.5" y="4" width="7" height="7" rx="2" />
            <rect x="3.5" y="13" width="7" height="7" rx="2" />
            <rect x="13.5" y="13" width="7" height="7" rx="2" />
          </svg>
          <span>{tr('По разделам', 'By Section')}</span>
        </button>
      </div>

      {view === 'roadmap' ? (
        <RoadmapCanvas read={read} onLearnTrack={onLearnTrack} onLesson={onLesson} />
      ) : (
        <SectionPager
          label={tr('Разделы учебника', 'Handbook sections')}
          idPrefix="learn"
          items={localizedSections}
          active={learnSection}
          onChange={onLearnSection}
          renderPage={(id) => {
            const section = localizedSections.find((s) => s.id === id)!;
            const total = lessons.filter((l) => section.tracks.includes(l.track)).length;
            return (
              <>
                <p className="hint section-hint">
                  {tr(
                    `${section.tracks.length} ${plural(section.tracks.length, 'тема', 'темы', 'тем')}, ${total} ${plural(total, 'урок', 'урока', 'уроков')}`,
                    `${section.tracks.length} ${section.tracks.length === 1 ? 'topic' : 'topics'}, ${total} ${total === 1 ? 'lesson' : 'lessons'}`,
                  )}
                </p>
                <div className="learn__topics">
                  {section.tracks.map((t) => {
                    const track = en?.tracks.get(t) ?? trackById.get(t)!;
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
                            {tr(
                              `${list.length} ${plural(list.length, 'урок', 'урока', 'уроков')}, ${done === list.length ? 'все прочитаны' : `прочитано ${done}`}`,
                              `${list.length} ${list.length === 1 ? 'lesson' : 'lessons'}, ${done === list.length ? 'all read' : `${done} read`}`,
                            )}
                          </span>
                          <span className="progress learn__progress" role="progressbar" aria-label={tr('Прочитано уроков', 'Lessons read')} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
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
                  {tr(
                    'Уроки основаны на материалах NN/g, Laws of UX, Apple, Google, W3C и справки Figma. После каждого есть 3 вопроса для закрепления.',
                    'Lessons distill NN/g, Laws of UX, Apple HIG, Material 3, W3C, and Figma docs into crisp reads, each followed by 3 practice questions.',
                  )}
                </p>
              </>
            );
          }}
        />
      )}
    </main>
  );
}

/** Мобильный «Холст Figma»: 5 фреймов-этапов со стрелками прототипа и синей рамкой выделения на текущем шаге */
function RoadmapCanvas({
  read,
  onLearnTrack,
  onLesson,
}: {
  read: Set<string>;
  onLearnTrack: (track: TrackId) => void;
  onLesson: (id: string, back?: 'home') => void;
}) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const lessonsByTrack = useMemo(() => {
    const map = new Map<TrackId, typeof lessons>();
    for (const l of lessons) {
      const list = map.get(l.track) ?? [];
      list.push(en?.lessons.get(l.id) ?? l);
      map.set(l.track, list);
    }
    return map;
  }, [en]);

  const next = useMemo(() => nextRoadmapLesson(lessons, read), [read]);
  const nextLesson = next ? (en?.lessons.get(next.lesson.id) ?? next.lesson) : null;
  const nextTrack = next ? (en?.tracks.get(next.track) ?? trackById.get(next.track)!) : null;
  const totalRead = lessons.filter((l) => read.has(l.id)).length;
  const totalPct = Math.round((totalRead / lessons.length) * 100);

  return (
    <div className="roadmap">
      {next && nextLesson && nextTrack ? (
        <button className="card roadmap__next" onClick={() => onLesson(nextLesson.id, 'home')}>
          <div className="roadmap__next-top">
            <span className="roadmap__next-tag">
              {tr(`Этап ${next.stage.code}, следующий урок`, `Stage ${next.stage.code}, next lesson`)}
            </span>
            <span className="hint nowrap">{totalRead} / {lessons.length}</span>
          </div>
          <div className="roadmap__next-title">{nextLesson.title}</div>
          <div className="roadmap__next-meta hint">
            {nextTrack.emoji} {nextTrack.title}, {readingMinutes(nextLesson)} {tr('мин', 'min')}
          </div>
          <span className="progress roadmap__next-bar" role="progressbar" aria-label={tr('Прогресс по маршруту', 'Roadmap progress')} aria-valuenow={totalPct} aria-valuemin={0} aria-valuemax={100}>
            <span className="progress__fill" style={{ width: `${totalPct}%` }} />
          </span>
        </button>
      ) : (
        <div className="card roadmap__done-banner">
          <b>🎉 {tr('Весь маршрут пройден!', 'Full roadmap completed!')}</b>
          <span className="hint">
            {tr(
              `Все ${lessons.length} уроков прочитаны, можно возвращаться к любой теме как к справочнику.`,
              `All ${lessons.length} lessons read. Come back to any topic anytime as a reference.`,
            )}
          </span>
        </div>
      )}

      <div className="roadmap__canvas">
        {ROADMAP_STAGES.map((stage, sIdx) => {
          const enStage = en?.stages.get(stage.id);
          const stageTitle = enStage?.title ?? stage.title;
          const stageSubtitle = enStage?.subtitle ?? stage.subtitle;
          const stageLessons = stage.tracks.flatMap((t) => lessonsByTrack.get(t) ?? []);
          const stageDone = stageLessons.filter((l) => read.has(l.id)).length;
          const stageComplete = stageLessons.length > 0 && stageDone === stageLessons.length;
          const stageActive = next?.stage.id === stage.id;

          return (
            <Fragment key={stage.id}>
              <section className={`roadmap__frame-wrap ${stageActive ? 'is-active' : ''} ${stageComplete ? 'is-complete' : ''}`} aria-labelledby={`stage-${stage.id}`}>
                <div className="roadmap__frame-bar">
                  <span id={`stage-${stage.id}`} className="roadmap__frame-name">
                    <span className="roadmap__hash" aria-hidden>#</span>
                    {stage.code} {stageTitle}
                  </span>
                  <span className={`roadmap__frame-stat ${stageComplete ? 'is-done' : ''}`}>
                    {stageComplete ? tr('✓ Готово', '✓ Done') : `${stageDone}/${stageLessons.length}`}
                  </span>
                </div>

                <div className="roadmap__frame">
                  <p className="hint roadmap__frame-sub">{stageSubtitle}</p>
                  <ol className="roadmap__nodes">
                    {stage.tracks.map((t, tIdx) => {
                      const track = en?.tracks.get(t) ?? trackById.get(t)!;
                      const list = lessonsByTrack.get(t) ?? [];
                      const done = list.filter((l) => read.has(l.id)).length;
                      const pct = list.length > 0 ? Math.round((done / list.length) * 100) : 0;
                      const mins = list.reduce((sum, l) => sum + readingMinutes(l), 0);
                      const isDone = list.length > 0 && done === list.length;
                      const isCurrent = next?.track === t;

                      return (
                        <li key={t} className={`roadmap__step ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}>
                          <span className="roadmap__rail" aria-hidden>
                            <span className={`roadmap__dot ${isDone ? 'is-done' : isCurrent ? 'is-current' : ''}`}>
                              {isDone ? '✓' : tIdx + 1}
                            </span>
                            {tIdx < stage.tracks.length - 1 && <span className={`roadmap__line ${isDone ? 'is-done' : ''}`} />}
                          </span>

                          <button className={`roadmap__node ${isCurrent ? 'is-current' : ''} ${isDone ? 'is-done' : ''}`} onClick={() => onLearnTrack(t)}>
                            {isCurrent && (
                              <>
                                <span className="roadmap__handle roadmap__handle--tl" aria-hidden />
                                <span className="roadmap__handle roadmap__handle--tr" aria-hidden />
                                <span className="roadmap__handle roadmap__handle--bl" aria-hidden />
                                <span className="roadmap__handle roadmap__handle--br" aria-hidden />
                              </>
                            )}
                            <span className="roadmap__node-emoji" aria-hidden>{track.emoji}</span>
                            <span className="roadmap__node-body">
                              <span className="roadmap__node-title">{track.title}</span>
                              <span className="hint roadmap__node-meta">
                                {tr(
                                  `${list.length} ${plural(list.length, 'урок', 'урока', 'уроков')}, ~${mins} мин`,
                                  `${list.length} ${list.length === 1 ? 'lesson' : 'lessons'}, ~${mins} min`,
                                )}
                              </span>
                              {done > 0 && !isDone && (
                                <span className="progress roadmap__node-bar" aria-hidden>
                                  <span className="progress__fill" style={{ width: `${pct}%` }} />
                                </span>
                              )}
                            </span>
                            <span className="chevron" aria-hidden>›</span>
                            {isCurrent && (
                              <span className="roadmap__dim-pill" aria-hidden>
                                {tr('Текущий', 'Current')} {done}/{list.length}
                              </span>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </section>

              {sIdx < ROADMAP_STAGES.length - 1 && (
                <div className={`roadmap__connector ${stageComplete ? 'is-done' : ''}`} aria-hidden>
                  <svg viewBox="0 0 24 32" width="24" height="32">
                    <circle cx="12" cy="4" r="3" className="roadmap__conn-dot" />
                    <line x1="12" y1="7" x2="12" y2="26" className="roadmap__conn-line" />
                    <path d="M7.5 22.5L12 27.5L16.5 22.5" className="roadmap__conn-arrow" />
                  </svg>
                </div>
              )}
            </Fragment>
          );
        })}
      </div>

      <p className="hint learn__note">
        {tr(
          'Маршрут составлен по программам Google UX Certificate, roadmap.sh и NN/g. Все темы открыты, можно идти по порядку или прыгать в нужную.',
          'Curated from Google UX Certificate, roadmap.sh, and NN/g. Every topic is open, follow in order or jump straight in.',
        )}
      </p>
    </div>
  );
}
