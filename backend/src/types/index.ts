// ─── Users ───────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface PublicUser {
  id: string;
  email: string;
  created_at: Date;
}

// ─── Sessions ────────────────────────────────────────────────────────────────
// БД зберігає token_hash; клієнту повертаємо сирий токен один раз при логіні.
export interface Session {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: Date;
  created_at: Date;
}

// ─── Workspaces ──────────────────────────────────────────────────────────────
export type WorkspaceRole = 'owner' | 'admin' | 'member';

export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  invite_code: string;
  created_at: Date;
}

export interface WorkspaceMember {
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  joined_at: Date;
}

// ─── Mood Logs ───────────────────────────────────────────────────────────────
export interface MoodLog {
  id: string;
  user_id: string;
  workspace_id: string;
  mood: string;
  words: string[];
  impact: string;
  logged_at: Date;
}

// ─── Request bodies ──────────────────────────────────────────────────────────
export interface SignUpBody { email: string; password: string; }
export interface SignInBody { email: string; password: string; }

export interface CreateWorkspaceBody { name: string; }
export interface JoinWorkspaceBody   { invite_code: string; }

export interface LogMoodBody {
  workspace_id: string;
  mood: string;
  words: string[];
  impact: string;
}
