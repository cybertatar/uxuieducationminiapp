import { useState } from 'react';
import type { Profile } from '../../../src/api-types';
import { Cat } from '../Cat';
import { tg } from '../tg';

export interface TelegramIdentity {
  displayName: string;
  username: string | null;
  photoUrl: string | null;
}

/** Имя, @username и аватарка напрямую из Telegram WebApp с фолбэком на профиль из API. */
export function getTelegramIdentity(profile: Profile | null, fallbackName: string): TelegramIdentity {
  const tgUser = tg?.initDataUnsafe?.user as
    | { first_name?: string; last_name?: string; username?: string; photo_url?: string }
    | undefined;
  const fullName = [tgUser?.first_name, tgUser?.last_name].filter(Boolean).join(' ').trim();
  const displayName = fullName || profile?.firstName?.trim() || fallbackName;
  const username = tgUser?.username ? `@${tgUser.username}` : null;
  const photoUrl = tgUser?.photo_url ?? null;
  return { displayName, username, photoUrl };
}

interface Props {
  photoUrl: string | null;
  name: string;
  size?: number;
}

export function TelegramAvatar({ photoUrl, name, size = 40 }: Props) {
  const [failed, setFailed] = useState(false);

  if (photoUrl && !failed) {
    return (
      <img
        className="tg-avatar"
        src={photoUrl}
        alt={name}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <span className="tg-avatar tg-avatar--cat" style={{ width: size, height: size }} aria-hidden>
      <Cat mood="happy" size={Math.round(size * 0.82)} />
    </span>
  );
}
