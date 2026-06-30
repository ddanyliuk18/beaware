-- Додаємо invite_code якого не було у 003_create_workspaces.sql
ALTER TABLE workspaces
    ADD COLUMN IF NOT EXISTS invite_code TEXT UNIQUE;

-- Для існуючих рядків (якщо запускаєш повторно) — генеруємо код
UPDATE workspaces SET invite_code = encode(gen_random_bytes(4), 'hex')
WHERE invite_code IS NULL;

-- Тепер ставимо NOT NULL
ALTER TABLE workspaces ALTER COLUMN invite_code SET NOT NULL;
