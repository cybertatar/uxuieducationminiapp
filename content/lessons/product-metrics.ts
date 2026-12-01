import type { Lesson, Link } from '../types';

const nng = (slug: string, title: string): Link => ({
  title: `NN/g: ${title}`,
  url: `https://www.nngroup.com/articles/${slug}/`,
});
const heartLink: Link = {
  title: 'Google Research: HEART Framework',
  url: 'https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/',
};
const northStarLink: Link = { title: 'Amplitude: North Star Playbook', url: 'https://amplitude.com/books/north-star' };

export const productMetricsLessons: Lesson[] = [
  {
    id: 'l-pm-funnel',
    track: 'product-metrics',
    title: 'Воронки, конверсия и активация',
    description: 'Где теряются пользователи, что такое Aha-момент и почему важен Time to Value.',
    topics: ['Воронки, конверсия и активация'],
    blocks: [
      { type: 'p', text: 'Воронка показывает, какая доля людей проходит каждый шаг пути — например, от корзины до оплаты. Она сразу подсвечивает **главное узкое место**.' },
      {
        type: 'image',
        image: 'pm-funnel',
        caption: 'Если 70% корзины отваливается на регистрации, чинить нужно именно этот шаг, а не кнопку в самом конце.',
      },
      {
        type: 'term',
        term: 'Aha-момент и Time to Value',
        text: 'Aha-момент — когда новичок впервые получил реальную пользу. Time to Value — сколько времени и шагов занял путь до него.',
      },
      { type: 'p', text: 'Не трактуй цифры в отрыве от контекста: высокий Bounce Rate на странице справки может означать, что человек мгновенно нашёл ответ.' },
    ],
    takeaways: [
      'Начинай улучшения с самого большого провала (узкого места) в воронке.',
      'Активация — это первый опыт ценности, а не просто регистрация.',
      'Всегда сегментируй конверсию по каналам и устройствам.',
    ],
    practice: ['pm-002', 'pm-003', 'pm-005'],
    sources: [nng('analytics-user-experience', 'Analytics & UX'), northStarLink],
  },
  {
    id: 'l-pm-retention',
    track: 'product-metrics',
    title: 'Retention, когорты и отток',
    description: 'Как понять по графику, нужен ли продукт людям, и зачем смотреть на когорты.',
    topics: ['Retention, когорты и отток'],
    blocks: [
      { type: 'p', text: '**Retention (удержание)** — главная проверка ценности продукта: возвращаются ли люди после первого запуска.' },
      {
        type: 'compare',
        bad: 'pm-retention-bad',
        good: 'pm-retention-good',
        caption: 'Если кривая падает в ноль — это «дырявое ведро». Выход на горизонтальное плато означает, что ядро пользователей остаётся.',
      },
      {
        type: 'list',
        items: [
          '**Когорта:** группа пришедших в один период (например, в апреле).',
          '**DAU/MAU (Stickiness):** как часто месячная аудитория заходит каждый день.',
          '**Период под задачу:** для мессенджера важен D1/D7, для отелей — месяцы и год.',
        ],
      },
    ],
    takeaways: [
      'Здоровая кривая Retention выходит на устойчивое плато, а не падает в ноль.',
      'Оценивай обновления по когортам, а не по общему MAU.',
      'Обрыв на 1-й день при крепком плато дальше — сигнал чинить онбординг.',
    ],
    practice: ['pm-012', 'pm-013', 'pm-017'],
    sources: [northStarLink, nng('analytics-user-experience', 'Analytics & UX')],
  },
  {
    id: 'l-pm-heart',
    track: 'product-metrics',
    title: 'HEART и North Star',
    description: 'Как связать UX с метриками через Google HEART и не попасться на vanity metrics.',
    topics: ['Фреймворк HEART и North Star'],
    blocks: [
      { type: 'p', text: 'Не все цифры одинаково полезны. Накопительные «1 200 000 скачиваний за всё время» всегда растут, но не говорят, здоров ли продукт.' },
      {
        type: 'compare',
        bad: 'pm-vanity',
        good: 'pm-actionable',
        caption: 'Действенные метрики (Retention, конверсия, отток) помогают принимать решения. Метрики тщеславия — только для красивых слайдов.',
      },
      {
        type: 'term',
        term: 'Google HEART',
        text: 'Пять осей оценки UX: Happiness (удовлетворённость), Engagement (вовлечённость), Adoption (освоение), Retention (удержание) и Task Success (успешность задач).',
      },
      { type: 'p', text: 'Чтобы выбрать конкретные числа, иди по цепочке **Goals → Signals → Metrics**, а на уровне всего продукта держи одну **North Star Metric**.' },
    ],
    takeaways: [
      'Отличай действенные метрики от накопительных метрик тщеславия.',
      'Используй HEART и Goals–Signals–Metrics, чтобы оцифровать UX-цели.',
      'North Star Metric отражает ценность, доставленную пользователям.',
    ],
    practice: ['pm-022', 'pm-023', 'pm-024'],
    sources: [heartLink, northStarLink],
  },
  {
    id: 'l-pm-ab',
    track: 'product-metrics',
    title: 'A/B-тесты без самообмана',
    description: 'Размер выборки, проблема подглядывания, эффект новизны и защитные метрики.',
    topics: ['A/B-тесты и эксперименты'],
    blocks: [
      { type: 'p', text: 'A/B-тест делит трафик между текущей версией (A) и новой (B), чтобы честно измерить эффект изменения на реальных пользователях.' },
      {
        type: 'compare',
        bad: 'pm-ab-bad',
        good: 'pm-ab-good',
        caption: 'Остановить тест на 2-й день, когда B случайно вырвался вперёд (peeking) — верный путь принять шум за победу.',
      },
      {
        type: 'list',
        items: [
          '**Срок:** минимум 1–2 полные недели, чтобы учесть будни и выходные.',
          '**Guardrail-метрики:** страхуют от роста кликов ценой отказов и возвратов.',
          '**Мало трафика?** Лучше 5 живых юзабилити-сессий, чем A/B на 100 визитах.',
        ],
      },
    ],
    takeaways: [
      'Фиксируй гипотезу, метрики и размер выборки до старта теста и не подглядывай.',
      'Всегда ставь защитные (guardrail) метрики рядом с целевой.',
      'A/B-тест отвечает «что лучше», но не отвечает «почему» — для этого нужны исследования.',
    ],
    practice: ['pm-034', 'pm-035', 'pm-036'],
    sources: [nng('ab-testing', 'A/B Testing 101')],
  },
  {
    id: 'l-pm-business',
    track: 'product-metrics',
    title: 'Бизнес-метрики и UX ROI',
    description: 'LTV и CAC, закон Гудхарта, корреляция ≠ причинность и как защищать UX в деньгах.',
    topics: ['Бизнес-метрики и UX-решения'],
    blocks: [
      { type: 'p', text: 'Сильный дизайнер умеет перевести интерфейс на язык бизнеса: не «здесь некрасиво», а **«теряем 30% корзины и 400 тикетов поддержки в месяц»**.' },
      {
        type: 'term',
        term: 'Закон Гудхарта',
        text: 'Когда одна метрика становится самоцелью, её начинают накручивать в ущерб реальной пользе. Противоядие — парные защитные метрики.',
      },
      {
        type: 'list',
        items: [
          '**LTV > CAC:** удержание и повторные заказы напрямую чинят юнит-экономику.',
          '**Корреляция ≠ причинность:** не заставляй людей делать действие только потому, что так делают активные.',
          '**Цифры + люди:** аналитика говорит «где», а интервью и тесты — «почему».',
        ],
      },
    ],
    takeaways: [
      'Обосновывай UX-улучшения через конверсию, удержание, LTV и экономию на поддержке.',
      'Помни закон Гудхарта и не путай корреляцию с причинностью.',
      'Сочетай количественную аналитику с качественными исследованиями.',
    ],
    practice: ['pm-041', 'pm-042', 'pm-043'],
    sources: [nng('ux-metrics-roi', 'UX Metrics and ROI'), nng('analytics-user-experience', 'Analytics & UX')],
  },
];
