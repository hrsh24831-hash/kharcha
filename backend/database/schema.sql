CREATE TABLE IF NOT EXISTS users (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL UNIQUE,
  password    VARCHAR(255)  NOT NULL,
  role        VARCHAR(20)   NOT NULL DEFAULT 'EMPLOYEE',
  manager_id  INTEGER       REFERENCES users(id),
  created_at  TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS categories (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL UNIQUE,
  created_at  TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS expenses (
  id               SERIAL PRIMARY KEY,
  user_id          INTEGER       NOT NULL REFERENCES users(id),
  category_id      INTEGER       NOT NULL REFERENCES categories(id),
  amount_paise     BIGINT        NOT NULL,
  description      TEXT,
  status           VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
  idempotency_key  VARCHAR(255)  NOT NULL,
  receipt_url      VARCHAR(500),
  receipt_path     VARCHAR(500),
  reviewed_by      INTEGER       REFERENCES users(id),
  review_comment   TEXT,
  created_at       TIMESTAMP     NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMP     NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_user_idempotency UNIQUE (user_id, idempotency_key)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id           SERIAL PRIMARY KEY,
  expense_id   INTEGER      NOT NULL REFERENCES expenses(id),
  actor_id     INTEGER      NOT NULL REFERENCES users(id),
  action       VARCHAR(50)  NOT NULL,
  old_status   VARCHAR(20),
  new_status   VARCHAR(20),
  remark       TEXT,
  created_at   TIMESTAMP    NOT NULL DEFAULT NOW()
);

ALTER TABLE users        ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories   ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses     ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs   ENABLE ROW LEVEL SECURITY;
