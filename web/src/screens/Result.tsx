import { useEffect, useState } from 'react';
import { lessonById, nextLesson } from '../../../content/lessons';
import { trackById, tracks, type TrackId } from '../../../content/meta';
import type { CompleteResponse, Profile, SessionRequest } from '../../../src/api-types';
import { scoreDiagnostic } from '../../../src/diagnostic';
import { api } from '../api';
import { BackButton, MainButton } from '../buttons';
import { Cat, type CatMood } from '../Cat';
import { useEnContent } from '../enContent';
import { days } from '../format';
import { useLanguage } from '../i18n';
import { Confetti } from '../quiz/Confetti';
import { RadarChart } from '../RadarChart';
import { StudyLinks } from '../StudyLinks';
import { notificationsOff, saveSettings } from '../notify';
import { ShareButton } from '../share';
import { SuggestCard } from '../SuggestCard';
import { haptic } from '../tg';
import type { QuizResult } from './Quiz';

interface Props {
  result: QuizResult;
  session: SessionRequest;
  /** Для предложения включить напоминание о стрике */
  profile: Profile | null;
  onProfile: (p: Profile) => void;
  /** Сервер решил, что пора предложить поддержать проект: покажем на главной */
  onOfferSupport: (kind: NonNullable<CompleteResponse['offerSupport']>) => void;
  onSettings: () => void;
  canRepeat: boolean;
  starting: boolean;
  onHome: () => void;
  onAgain: () => void;
  /** Переход в «Учебник» сразу к рекомендованному этапу роадмапа */
  onOpenStage: (stageId: string | null) => void;
  /** Отказ от маршрута — перейти к свободному выбору тем для тестов */
  onOpenTracks: () => void;
  /** Открыть урок учебника по теме ошибки */
  onLesson: (id: string) => void;
  /** «Предложить вопрос» по только что пройденной теме; нет — после разминки и повторения, где темы вперемешку */
  onSuggest?: (track: TrackId) => void;
  /** Итог разминки: вместо «Ещё 10 вопросов» зовём в тему, где больше всего ошибок, или к выбору темы */
  warmup?: { track: TrackId | null; onTrack: (track: TrackId) => void; onTracks: () => void };
  /** Закрепление после урока: дальше — следующий урок, а после последнего — вопросы по всей теме */
  lessonActions?: {
    onNext: (id: string) => void;
    onTrack: (track: TrackId) => void;
    onLessons: (track: TrackId) => void;
  };
}

function headline(ratio: number, tr: (ru: string, en: string) => string): { mood: CatMood; text: string } {
  if (ratio === 1) return { mood: 'celebrate', text: tr('Без единой ошибки!', 'Flawless!') };
  if (ratio >= 0.8) return { mood: 'celebrate', text: tr('Отличный результат', 'Great result') };
  if (ratio >= 0.5) return { mood: 'happy', text: tr('Неплохо!', 'Good job!') };
  return { mood: 'sad', text: tr('Есть что подтянуть', 'Room to grow') };
}

/** Подпись к карточке результата: тема, урок или тип сессии */
function sessionTitle(s: SessionRequest, tr: (ru: string, en: string) => string, en: ReturnType<typeof useEnContent>): string {
  if (s.mode === 'track') return (en?.tracks.get(s.track) ?? trackById.get(s.track)!).title;
  if (s.mode === 'lesson') {
    const title = (en?.lessons.get(s.lesson) ?? lessonById.get(s.lesson)!).title;
    return tr(`Урок «${title}»`, `Lesson "${title}"`);
  }
  if (s.mode === 'diagnostic') return tr('Карта навыков', 'Skill Map');
  return s.mode === 'warmup' ? tr('Разминка', 'Warm-up') : tr('Повторение', 'Review');
}

/** Число, которое «докручивается» от from до to */
function useCountUp(to: number, from: number, enabled: boolean) {
  const [value, setValue] = useState(enabled ? from : to);
  useEffect(() => {
    if (!enabled) {
      setValue(to);
      return;
    }
    const t = setTimeout(() => setValue(to), 450);
    return () => clearTimeout(t);
  }, [to, enabled]);
  return value;
}

export function Result({ result, session, profile, onProfile, onOfferSupport, onSettings, canRepeat, starting, onHome, onAgain, onOpenStage, onOpenTracks, onLesson, onSuggest, warmup, lessonActions }: Props) {
  const { lang, tr } = useLanguage();
  const en = useEnContent(lang);
  const [streak, setStreak] = useState<CompleteResponse | null>(null);
  const ratio = result.correct / result.total;
  const { mood, text } = headline(ratio, tr);
  const shownStreak = useCountUp(streak?.current ?? 0, Math.max(0, (streak?.current ?? 1) - 1), !!streak?.extended);
  const diagnostic = session.mode === 'diagnostic' ? scoreDiagnostic(result.tracks, result.answers) : null;
  const lessonTrack = session.mode === 'lesson' ? lessonById.get(session.lesson)!.track : null;
  const lesson =
    session.mode === 'lesson' && lessonActions && lessonTrack
      ? {
          next: nextLesson(session.lesson),
          track: lessonTrack,
          onNext: lessonActions.onNext,
          onTrack: lessonActions.onTrack,
          onLessons: () => lessonActions.onLessons(lessonTrack),
        }
      : undefined;
  const suggestTrack = session.mode === 'track' ? session.track : lessonTrack;

  useEffect(() => {
    api
      .complete()
      .then((s) => {
        setStreak(s);
        if (s.extended) haptic.success();
        if (s.offerSupport) onOfferSupport(s.offerSupport);
      })
      .catch(() => {});
  }, []);

  return (
    <main className="screen result">
      <BackButton onClick={onHome} />

      <div className="result__hero">
        {ratio >= 0.8 && <Confetti count={24} />}
        <Cat mood={mood} size={112} />
        {diagnostic ? (
          <>
            <span className="chip result__level">Уровень: {diagnostic.level.title}</span>
            <h1 className="result__title">{diagnostic.level.title}</h1>
            <p className="hint result__level-summary">{diagnostic.level.summary}</p>
          </>
        ) : (
          <h1 className="result__title">{text}</h1>
        )}
        <ol className="result__dots" aria-label={`${result.correct} из ${result.total} правильно`}>
          {result.answers.map((ok, i) => (
            <li key={i} className={ok ? 'is-correct' : 'is-wrong'} style={{ animationDelay: `${i * 45}ms` }} />
          ))}
        </ol>
        <p className="result__score">
          {result.correct} из {result.total} правильно{diagnostic ? ` · ${diagnostic.pct}%` : ''}
        </p>
        {diagnostic ? (
          <ShareButton
            className="result__share"
            label="Поделиться радаром"
            request={{
              kind: 'diagnostic',
              level: diagnostic.level.title,
              correct: diagnostic.correct,
              total: diagnostic.total,
              axes: diagnostic.axes.map((a) => ({ label: a.shortLabel, pct: a.pct })),
            }}
            card={{
              kind: 'diagnostic',
              level: diagnostic.level.title,
              score: `${diagnostic.correct} из ${diagnostic.total}`,
              pct: diagnostic.pct,
              summary: diagnostic.level.summary,
              axes: diagnostic.axes.map((a) => ({ label: a.shortLabel, pct: a.pct })),
            }}
          />
        ) : (
          <ShareButton
            className="result__share"
            label={tr('Поделиться результатом', 'Share result')}
            request={{ kind: 'result', session, correct: result.correct, total: result.total }}
            card={{ kind: 'result', tag: sessionTitle(session, tr, en), score: tr(`${result.correct} из ${result.total}`, `${result.correct} of ${result.total}`), headline: text, answers: result.answers, mood }}
          />
        )}
      </div>

      {diagnostic && (
        <>
          <section className="card result__radar" aria-label="Карта навыков">
            <RadarChart axes={diagnostic.axes} />
            <div className="result__radar-meta">
              <div>
                <span className="hint">Сильная сторона</span>
                <b>
                  {diagnostic.strongest.label} · {diagnostic.strongest.pct}%
                </b>
              </div>
              <div>
                <span className="hint">Точка роста</span>
                <b>
                  {diagnostic.weakest.label} · {diagnostic.weakest.pct}%
                </b>
              </div>
            </div>
          </section>

          <section className="card home-roadmap" aria-label="Рекомендация по маршруту">
            <div className="home-roadmap__top">
              <span className="home-roadmap__label">Куда дальше</span>
              <span className="hint nowrap">{diagnostic.pct}% всего</span>
            </div>
            <ol className="home-roadmap__rail" aria-label="Результат по 5 этапам маршрута">
              {diagnostic.stages.map((s, i) => {
                const isTarget = diagnostic.recommendedStage?.id === s.stage.id;
                const isCleared = !isTarget && s.total > 0 && s.pct >= 67;
                const state = isTarget ? 'is-current' : isCleared ? 'is-done' : '';
                return (
                  <li key={s.stage.id} className={`home-roadmap__step ${state}`}>
                    <span className="home-roadmap__dot">{isCleared ? '✓' : s.stage.code}</span>
                    {i < diagnostic.stages.length - 1 && <span className={`home-roadmap__line ${isCleared ? 'is-done' : ''}`} aria-hidden />}
                  </li>
                );
              })}
            </ol>
            <div className="home-roadmap__body">
              <div className="home-roadmap__title">
                {diagnostic.recommendedStage
                  ? `Рекомендуем этап ${diagnostic.recommendedStage.code} · ${diagnostic.recommendedStage.title}`
                  : 'Все 5 этапов на уверенном уровне'}
              </div>
              <div className="hint">{diagnostic.stageReason}</div>
            </div>
          </section>
        </>
      )}

      {streak && (
        <div className={`card result__streak ${streak.extended ? 'is-new' : ''}`}>
          <span className="result__streak-flame" aria-hidden>
            🔥
          </span>
          <span>
            <b className="result__streak-count">
              {shownStreak} {tr(`${days(shownStreak)} подряд`, shownStreak === 1 ? 'day streak' : 'days streak')}{streak.extended ? '!' : ''}
            </b>
            <br />
            <span className="hint">
              {streak.extended
                ? streak.freezeUsed && streak.freezeEarned
                  ? tr('❄️ Заморозка спасла стрик, и ты получил +1 новую!', '❄️ Freeze saved your streak and you earned +1 new freeze!')
                  : streak.freezeUsed
                    ? tr('❄️ Заморозка спасла стрик! День в копилке.', '❄️ Freeze saved your streak! Today counts.')
                    : streak.freezeEarned
                      ? tr('День в копилке! +1 ❄️ заморозка в запас.', 'Today counts! +1 ❄️ freeze earned.')
                      : tr('День в копилке!', 'Today counts!')
                : tr('Сегодня уже в зачёте, приходи завтра', 'Today is already counted, see you tomorrow')}
            </span>
          </span>
        </div>
      )}

      {streak && profile && <ReminderOffer profile={profile} onProfile={onProfile} onSettings={onSettings} />}

      {warmup && (
        <div className="card result__next">
          <b>Разминка пройдена</b>
          <span className="hint">
            {warmup.track
              ? `Чаще всего ошибки были в теме «${trackById.get(warmup.track)!.title}» — давай начнём с неё.`
              : `Ни одной ошибки! Выбирай любую из ${tracks.length} тем — и поехали глубже.`}
          </span>
        </div>
      )}

      {lesson && (
        <div className="card result__next">
          <b>{lesson.next ? `Дальше: «${lesson.next.title}»` : 'Уроки по теме пройдены'}</b>
          <span className="hint">
            {lesson.next
              ? lesson.next.description
              : `Проверь себя на вопросах по всей теме «${trackById.get(lesson.track)!.title}»: там есть и то, чего не было в уроках.`}
          </span>
        </div>
      )}

      {result.mistakes.length > 0 && (
        <>
          <h2 className="section-title">{tr('Что подтянуть', 'What to review')}</h2>
          <p className="hint section-hint">
            {tr('Эти вопросы вернутся на повторение завтра. А пока можно прочитать урок или первоисточник.', 'These questions will return for review tomorrow. Read the lesson or source below.')}
          </p>
          <div className="mistakes">
            {result.mistakes.map((q) => {
              const locQ = en?.questions.get(q.id) ?? q;
              return (
                <div key={q.id} className="card mistake">
                  <span className="chip">{locQ.topic}</span>
                  <p className="mistake__summary">{locQ.summary}</p>
                  <StudyLinks track={q.track} topic={q.topic} links={locQ.links} onLesson={onLesson} />
                </div>
              );
            })}
          </div>
        </>
      )}

      {onSuggest && suggestTrack && <SuggestCard onClick={() => onSuggest(suggestTrack)} />}

      {lesson ? (
        lesson.next ? (
          <MainButton text={tr('Следующий урок', 'Next lesson')} onClick={() => lesson.onNext(lesson.next!.id)} secondary={{ text: tr('Учебник', 'Handbook'), onClick: lesson.onLessons }} />
        ) : (
          <MainButton
            text={tr('Вопросы по теме', 'Practice topic')}
            onClick={() => lesson.onTrack(lesson.track)}
            loading={starting}
            secondary={{ text: tr('Учебник', 'Handbook'), onClick: lesson.onLessons }}
          />
        )
      ) : warmup ? (
        warmup.track ? (
          <MainButton
            text={tr('Начать тему', 'Start topic')}
            onClick={() => warmup.onTrack(warmup.track!)}
            loading={starting}
            secondary={{ text: tr('Все темы', 'All topics'), onClick: warmup.onTracks }}
          />
        ) : (
          <MainButton text={tr('Выбрать тему', 'Choose topic')} onClick={warmup.onTracks} secondary={{ text: tr('На главную', 'Home'), onClick: onHome }} />
        )
      ) : diagnostic ? (
        diagnostic.recommendedStage ? (
          <MainButton
            text={tr(`Начать с этапа ${diagnostic.recommendedStage.code}`, `Start at Stage ${diagnostic.recommendedStage.code}`)}
            onClick={() => onOpenStage(diagnostic.recommendedStage!.id)}
            secondary={{ text: tr('Решать тесты самому', 'Practice topics freely'), onClick: onOpenTracks }}
          />
        ) : (
          <MainButton
            text={tr('Выбрать тему для тестов', 'Choose a topic')}
            onClick={onOpenTracks}
            secondary={{ text: tr('Открыть учебник', 'Open handbook'), onClick: () => onOpenStage(null) }}
          />
        )
      ) : canRepeat ? (
        <MainButton
          text={tr('Ещё 10 вопросов', '10 more questions')}
          onClick={onAgain}
          loading={starting}
          secondary={{ text: tr('На главную', 'Home'), onClick: onHome }}
        />
      ) : (
        <MainButton text={tr('На главную', 'Home')} onClick={onHome} />
      )}
    </main>
  );
}

const OFFER_KEY = 'reminder-offer-dismissed';

function offerDismissed() {
  try {
    return localStorage.getItem(OFFER_KEY) === '1';
  } catch {
    return false;
  }
}

/**
 * Сразу после засчитанного дня — лучший момент предложить напоминание: человек только что увидел стрик.
 * Показываем, пока уведомления выключены и человек не отказался; включается в одно касание.
 */
function ReminderOffer({ profile, onProfile, onSettings }: { profile: Profile; onProfile: (p: Profile) => void; onSettings: () => void }) {
  const s = profile.settings;
  // Решение принимаем один раз при показе: после включения карточка остаётся и подтверждает, что всё готово
  const [shown] = useState(() => notificationsOff(s) && !s.pausedUntil && !offerDismissed());
  const [state, setState] = useState<'offer' | 'done' | 'denied' | 'hidden'>('offer');
  if (!shown || state === 'hidden') return null;

  const enable = async () => {
    const ok = await saveSettings(profile, { reminderEnabled: true }, { reminderEnabled: true }, onProfile);
    setState(ok ? 'done' : 'denied');
  };
  const dismiss = () => {
    try {
      localStorage.setItem(OFFER_KEY, '1');
    } catch {
      // Хранилище недоступно — предложим ещё раз в следующий раз
    }
    setState('hidden');
  };

  if (state === 'done') {
    return (
      <div className="card offer" role="status">
        <b>🔔 Готово, напомню в {s.reminderTime}</b>
        <span className="hint">Напишу, только если за день ещё не было теста.</span>
        <button className="link" onClick={onSettings}>
          Время и вопрос дня — в настройках
        </button>
      </div>
    );
  }

  return (
    <div className="card offer">
      <b>🔔 Напомнить, если забудешь?</b>
      <span className="hint">
        {state === 'denied'
          ? 'Чтобы бот мог писать, нужно разрешение. Нажми «Напоминать» ещё раз и разреши — или просто нажми «Старт» в чате с ботом.'
          : `Пришлю сообщение в ${s.reminderTime}, только если стрик под угрозой.`}
      </span>
      <div className="offer__actions">
        <button className="button button--primary" onClick={enable}>
          Напоминать
        </button>
        <button className="button button--secondary" onClick={dismiss}>
          Не надо
        </button>
      </div>
    </div>
  );
}
