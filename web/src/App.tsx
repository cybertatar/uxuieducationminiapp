import { Suspense, useCallback, useEffect, useState } from 'react';
import { sections, tracks, type SectionId, type TrackId } from '../../content/meta';
import type { CompleteResponse, Profile } from '../../src/api-types';
import { api } from './api';
import { Cat } from './Cat';
import { ErrorBoundary } from './ErrorBoundary';
import { importWithRetry, lazyRetry } from './lazy';
import { OverscrollCat } from './OverscrollCat';
import { WinterDecor } from './WinterDecor';
import { Home, type HomeTab, type SectionFilter } from './screens/Home';
import type { QuizResult } from './screens/Quiz';
import { tg } from './tg';

const Quiz = lazyRetry(() => import('./screens/Quiz').then((m) => ({ default: m.Quiz })));
const Result = lazyRetry(() => import('./screens/Result').then((m) => ({ default: m.Result })));
const LearnTrack = lazyRetry(() => import('./screens/LearnTrack').then((m) => ({ default: m.LearnTrack })));
const Lesson = lazyRetry(() => import('./screens/Lesson').then((m) => ({ default: m.Lesson })));
const Calendar = lazyRetry(() => import('./screens/Calendar').then((m) => ({ default: m.Calendar })));
const Settings = lazyRetry(() => import('./screens/Settings').then((m) => ({ default: m.Settings })));
const ProfileScreen = lazyRetry(() => import('./screens/Profile').then((m) => ({ default: m.Profile })));
const Suggest = lazyRetry(() => import('./screens/Suggest').then((m) => ({ default: m.Suggest })));
const Support = lazyRetry(() => import('./screens/Support').then((m) => ({ default: m.Support })));
const SupportOffer = lazyRetry(() => import('./screens/Support').then((m) => ({ default: m.SupportOffer })));

export type SessionMode =
  | { mode: 'track'; track: TrackId }
  | { mode: 'review' }
  | { mode: 'warmup' }
  | { mode: 'diagnostic' }
  | { mode: 'lesson'; lesson: string };

/** Куда звать после разминки: тема, где больше всего ошибок (при равенстве — раньше в списке тем). Без ошибок — null. */
function warmupNext(result: QuizResult): TrackId | null {
  const mistakes = new Map<TrackId, number>();
  for (const q of result.mistakes) mistakes.set(q.track, (mistakes.get(q.track) ?? 0) + 1);
  let best: TrackId | null = null;
  for (const t of tracks) if ((mistakes.get(t.id) ?? 0) > (best ? mistakes.get(best)! : 0)) best = t.id;
  return best;
}

type Screen =
  | { name: 'home' }
  | { name: 'quiz'; session: SessionMode; questionIds: string[] }
  | { name: 'result'; session: SessionMode; result: QuizResult }
  | { name: 'learn-track'; track: TrackId }
  | { name: 'lesson'; id: string; back?: 'home' }
  | { name: 'settings' }
  | { name: 'profile' }
  | { name: 'calendar' }
  | { name: 'support' }
  /** back — куда вернуться: на главную или к итогам сессии, не потеряв их */
  | { name: 'suggest'; track?: TrackId; back: Screen };

/** Скелет экрана на время подгрузки ленивого чанка */
function ScreenFallback() {
  return (
    <main className="screen" aria-busy>
      <div className="card skeleton" style={{ height: 120 }} />
      <div className="card skeleton" style={{ height: 220, marginTop: 12 }} />
    </main>
  );
}

/** Последний открытый раздел тем и тему учебника помним на устройстве: кто учит Figma, не переключается каждый раз */
const SECTION_KEY = 'tracks-section';
const LEARN_KEY = 'learn-section';

function loadPref<T extends string>(key: string, fallback: T): T {
  try {
    return (localStorage.getItem(key) as T | null) ?? fallback;
  } catch {
    return fallback;
  }
}

function savePref(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Хранилище недоступно — просто не запоминаем
  }
}

export function App() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState(false);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [starting, setStarting] = useState(false);
  // Предложение поддержать ждёт возвращения на главную: экран итогов им не перебиваем
  const [offerSupport, setOfferSupport] = useState<CompleteResponse['offerSupport']>(null);
  const [tab, setTab] = useState<HomeTab>('progress');
  const [section, setSection] = useState<SectionFilter>(() => loadPref<SectionFilter>(SECTION_KEY, 'all'));
  // Неизвестный раздел пейджер сам заменит первым
  const [learnSection, setLearnSection] = useState<SectionId>(() => loadPref<SectionId>(LEARN_KEY, sections[0].id));
  const [learnQuery, setLearnQuery] = useState('');
  const [focusStageId, setFocusStageId] = useState<string | null>(null);

  // Ссылка t.me/<бот>?startapp=<id урока> — из «Поделиться уроком»: подгружаем список уроков и открываем нужный
  useEffect(() => {
    const param = tg?.initDataUnsafe?.start_param;
    if (!param) return;
    importWithRetry(() => import('../../content/lessons'))
      .then(({ lessonById }) => {
        if (lessonById.has(param)) setScreen({ name: 'lesson', id: param });
      })
      .catch(() => {});
  }, []);

  const refresh = useCallback(() => {
    api
      .me()
      .then((p) => {
        setProfile(p);
        setError(false);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(refresh, [refresh]);

  const start = async (session: SessionMode) => {
    if (starting) return;
    setStarting(true);
    try {
      const { questionIds } = await api.session(session);
      if (questionIds.length > 0) setScreen({ name: 'quiz', session, questionIds });
    } catch {
      setError(true);
    } finally {
      setStarting(false);
    }
  };

  const goHome = () => {
    setScreen({ name: 'home' });
    // Экран результатов длинный — без этого главная открылась бы с его прокруткой
    window.scrollTo({ top: 0 });
    refresh();
  };

  const openRoadmapStage = (stageId: string | null) => {
    setFocusStageId(stageId);
    setTab('learn');
    setScreen({ name: 'home' });
    refresh();
  };

  const openTracksSelfStudy = () => {
    setTab('tracks');
    goHome();
  };

  const openSupport = () => {
    setScreen({ name: 'support' });
    window.scrollTo({ top: 0 });
  };

  const openLesson = (id: string, back?: 'home') => setScreen({ name: 'lesson', id, back });
  const openSuggest = (back: Screen, track?: TrackId) => {
    setScreen({ name: 'suggest', track, back });
    window.scrollTo({ top: 0 });
  };
  // Тема учебника: сюда ведут «Назад» из урока и «Учебник» после закрепления
  const openLearnTrack = (track: TrackId) => {
    setTab('learn');
    setScreen({ name: 'learn-track', track });
  };

  // Отметку ставим сразу: сеть не должна задерживать галочку в списке уроков
  const markRead = (id: string) => {
    setProfile((p) => (p && !p.lessonsRead.includes(id) ? { ...p, lessonsRead: [...p.lessonsRead, id] } : p));
    api.lessonRead(id).catch(() => {
      // Не критично: урок отметится при следующем прочтении
    });
  };

  if (error && !profile) {
    return (
      <main className="screen screen--center">
        <WinterDecor />
        <div className="empty">
          <Cat mood="sleep" size={96} />
          <p>Не вышло загрузить тренажёр. Проверь интернет и попробуй ещё раз.</p>
          <button className="button button--secondary" onClick={refresh}>
            Повторить
          </button>
        </div>
      </main>
    );
  }

  return (
    <ErrorBoundary onReset={goHome}>
      <WinterDecor />
      <Suspense fallback={<ScreenFallback />}>{renderScreen()}</Suspense>
      {offerSupport && screen.name === 'home' && profile && (
        <Suspense fallback={null}>
          <SupportOffer
            kind={offerSupport}
            onSupport={() => {
              setOfferSupport(null);
              openSupport();
            }}
            onClose={() => setOfferSupport(null)}
          />
        </Suspense>
      )}
      <OverscrollCat />
    </ErrorBoundary>
  );

  function renderScreen() {
    switch (screen.name) {
      case 'quiz':
        return (
          <Quiz
            key={screen.questionIds.join()}
            session={screen.session}
            questionIds={screen.questionIds}
            streakCounted={profile?.streak.todayDone ?? false}
            onExit={goHome}
            onFinish={(result) => setScreen({ name: 'result', session: screen.session, result })}
          />
        );
      case 'lesson':
        return (
          <Lesson
            key={screen.id}
            lessonId={screen.id}
            read={profile?.lessonsRead.includes(screen.id) ?? false}
            starting={starting}
            onBack={(track) => (screen.back === 'home' ? setScreen({ name: 'home' }) : openLearnTrack(track))}
            onRead={() => markRead(screen.id)}
            onPractice={() => start({ mode: 'lesson', lesson: screen.id })}
          />
        );
      case 'result': {
        const { session } = screen;
        const next = session.mode === 'warmup' ? warmupNext(screen.result) : undefined;
        return (
          <Result
            result={screen.result}
            session={session}
            profile={profile}
            onProfile={setProfile}
            onOfferSupport={setOfferSupport}
            onSettings={() => setScreen({ name: 'settings' })}
            onHome={goHome}
            onAgain={() => start(screen.session)}
            onOpenStage={openRoadmapStage}
            onOpenTracks={openTracksSelfStudy}
            onLesson={openLesson}
            onSuggest={
              session.mode === 'track' || session.mode === 'lesson'
                ? (track) => openSuggest(screen, track)
                : undefined
            }
            canRepeat={session.mode === 'track'}
            starting={starting}
            warmup={
              next === undefined
                ? undefined
                : {
                    track: next,
                    onTrack: (track) => start({ mode: 'track', track }),
                    onTracks: () => {
                      setTab('tracks');
                      goHome();
                    },
                  }
            }
            lessonActions={
              session.mode === 'lesson'
                ? {
                    onNext: openLesson,
                    onTrack: (track) => start({ mode: 'track', track }),
                    onLessons: openLearnTrack,
                  }
                : undefined
            }
          />
        );
      }
      case 'learn-track':
        return profile && <LearnTrack track={screen.track} profile={profile} onBack={goHome} onLesson={openLesson} />;
      case 'calendar':
        return profile && <Calendar profile={profile} onBack={goHome} onSettings={() => setScreen({ name: 'settings' })} />;
      case 'suggest':
        return <Suggest track={screen.track} onBack={() => setScreen(screen.back)} />;
      case 'support':
        return <Support profile={profile} onBack={goHome} onProfile={setProfile} />;
      case 'settings':
        return profile && <Settings profile={profile} onBack={goHome} onChange={setProfile} onSupport={openSupport} />;
      case 'profile':
        return (
          profile && (
            <ProfileScreen
              profile={profile}
              onBack={goHome}
              onCalendar={() => {
                setScreen({ name: 'calendar' });
                window.scrollTo({ top: 0 });
              }}
              onSettings={() => {
                setScreen({ name: 'settings' });
                window.scrollTo({ top: 0 });
              }}
            />
          )
        );
      default:
        return (
          <Home
            profile={profile}
            starting={starting}
            tab={tab}
            onTab={setTab}
            section={section}
            onSection={(s) => {
              setSection(s);
              savePref(SECTION_KEY, s);
            }}
            learnSection={learnSection}
            onLearnSection={(s) => {
              setLearnSection(s);
              savePref(LEARN_KEY, s);
            }}
            learnQuery={learnQuery}
            onLearnQuery={setLearnQuery}
            focusStageId={focusStageId}
            onClearFocusStage={() => setFocusStageId(null)}
            onLearnTrack={openLearnTrack}
            onStart={start}
            onLesson={openLesson}
            onSettings={() => {
              setScreen({ name: 'settings' });
              window.scrollTo({ top: 0 });
            }}
            onProfile={() => {
              setScreen({ name: 'profile' });
              window.scrollTo({ top: 0 });
            }}
            onSuggest={() => openSuggest({ name: 'home' })}
            onSupport={openSupport}
            onCalendar={() => {
              setScreen({ name: 'calendar' });
              window.scrollTo({ top: 0 });
            }}
          />
        );
    }
  }
}
