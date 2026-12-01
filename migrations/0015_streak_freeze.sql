-- Заморозка стрика: у каждого пользователя по умолчанию 1 заморозка (максимум 2, +1 за каждые 7 дней подряд).
-- Когда человек пропускает день, заморозка автоматически закрывает пропуск при следующем занятии,
-- а дата пропуска сохраняется в streak_freezes, чтобы календарь и неделя на главной показывали ❄️.
ALTER TABLE users ADD COLUMN streak_freezes INTEGER NOT NULL DEFAULT 1;

CREATE TABLE streak_freezes (
  user_id INTEGER NOT NULL,
  date TEXT NOT NULL,                     -- локальная дата YYYY-MM-DD пропущенного дня, закрытого заморозкой
  PRIMARY KEY (user_id, date)
);
