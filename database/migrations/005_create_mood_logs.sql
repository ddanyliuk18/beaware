-- mood: вибраний смайл (step 1)
-- words: масив слів-дескрипторів (step 2)
-- impact: фактор впливу (step 3)

CREATE TABLE mood_logs (
    id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID        NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    workspace_id UUID        NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    mood         TEXT        NOT NULL,
    words        TEXT[]      NOT NULL DEFAULT '{}',
    impact       TEXT        NOT NULL,
    logged_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_mood_logs_workspace ON mood_logs(workspace_id);
CREATE INDEX idx_mood_logs_user      ON mood_logs(user_id);
CREATE INDEX idx_mood_logs_logged_at ON mood_logs(logged_at DESC);
