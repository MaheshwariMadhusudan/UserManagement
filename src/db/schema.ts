export const CREATE_USERS_TABLE = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    type TEXT NOT NULL,
    origin TEXT NOT NULL DEFAULT 'remote',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`;
