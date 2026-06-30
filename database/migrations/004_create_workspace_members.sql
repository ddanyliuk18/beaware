-- TASKS 2 + 3 + 4 (part 2): the junction table linking users <-> workspaces.
--
-- This ONE table answers all three of these at once:
--   * TASK 2: which user has which workspace  -> each row is one membership
--   * TASK 3: a user joining a workspace       -> INSERT a row here
--   * TASK 4: a user's role in a workspace      -> the "role" column


CREATE TYPE workspace_role AS ENUM ('owner', 'admin', 'member');

CREATE TABLE workspace_members (
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role workspace_role NOT NULL DEFAULT 'member',
    joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (workspace_id, user_id)
);

CREATE INDEX idx_wm_user ON workspace_members(user_id);
