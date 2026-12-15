-- Esquema de la base de datos. Se aplica al arrancar la app (CREATE TABLE IF NOT EXISTS).
-- COLLATE NOCASE hace que la unicidad y las comparaciones de email ignoren mayúsculas/minúsculas.
-- Ej: rabih@mail.com y Rabih@Mail.com son el mismo email.

CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre        TEXT NOT NULL,
    apellido      TEXT NOT NULL,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);