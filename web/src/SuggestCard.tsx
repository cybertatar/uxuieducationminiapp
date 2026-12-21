import { useLanguage } from './i18n';

/** Вход в «Предложить вопрос»: внизу списка тем и на экране итогов */
export function SuggestCard({ onClick }: { onClick: () => void }) {
  const { tr } = useLanguage();
  return (
    <button className="card review suggest-card" onClick={onClick}>
      <span className="review__icon suggest-card__icon" aria-hidden>
        +
      </span>
      <span className="review__body">
        <span className="review__title">{tr('Предложить вопрос', 'Suggest a Question')}</span>
        <span className="hint">
          {tr(
            'Знаешь, о чём спросить? Лучшие вопросы попадут в тренажёр с подписью автора',
            'Have a great UX question? The best submissions are published with your credit',
          )}
        </span>
      </span>
      <span className="chevron" aria-hidden>
        ›
      </span>
    </button>
  );
}
