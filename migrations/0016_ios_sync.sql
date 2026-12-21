-- Одноразовые коды привязки iOS-клиента (живут 10 минут) и долгоживущие токены (хранятся как SHA-256 хеш).
CREATE TABLE ios_link_codes (
  code TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX ios_link_codes_expires ON ios_link_codes(expires_at);

CREATE TABLE ios_tokens (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  last_used_at INTEGER NOT NULL
);

CREATE INDEX ios_tokens_user ON ios_tokens(user_id);
