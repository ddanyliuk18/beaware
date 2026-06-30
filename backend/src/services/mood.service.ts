import { pool } from '../db/pool';
import { ApiError } from '../utils/ApiError';
import { MoodLog, LogMoodBody } from '../types';

export const MoodService = {
  async log(userId: string, body: LogMoodBody): Promise<MoodLog> {
    const { workspace_id, mood, words, impact } = body;

    if (!workspace_id || !mood || !words?.length || !impact) {
      throw ApiError.badRequest(
        'workspace_id, mood, words and impact are required',
        'MISSING_FIELDS'
      );
    }

    // Перевіряємо, що юзер є членом workspace перед тим як зберегти лог
    const { rows: memberRows } = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspace_id, userId]
    );
    if (!memberRows[0]) {
      throw ApiError.forbidden('You are not a member of this workspace', 'NOT_MEMBER');
    }

    const { rows } = await pool.query(
      `INSERT INTO mood_logs (user_id, workspace_id, mood, words, impact)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, workspace_id, mood, words, impact]
    );

    return rows[0] as MoodLog;
  },

  // Для менеджера — агрегована статистика по workspace
  async getWorkspaceLogs(
    workspaceId: string,
    requestingUserId: string
  ): Promise<MoodLog[]> {
    // Тільки owner/admin бачать всі логи workspace
    const { rows: memberRows } = await pool.query(
      `SELECT role FROM workspace_members
       WHERE workspace_id = $1 AND user_id = $2`,
      [workspaceId, requestingUserId]
    );

    if (!memberRows[0]) {
      throw ApiError.forbidden('You are not a member of this workspace', 'NOT_MEMBER');
    }
    if (memberRows[0].role === 'member') {
      throw ApiError.forbidden('Only managers can view team logs', 'INSUFFICIENT_ROLE');
    }

    const { rows } = await pool.query(
      `SELECT ml.*, u.email
       FROM mood_logs ml
       JOIN users u ON u.id = ml.user_id
       WHERE ml.workspace_id = $1
       ORDER BY ml.logged_at DESC`,
      [workspaceId]
    );
    return rows;
  },

  // Власні логи юзера в конкретному workspace
  async getMyLogs(userId: string, workspaceId: string): Promise<MoodLog[]> {
    const { rows: memberRows } = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspaceId, userId]
    );
    if (!memberRows[0]) {
      throw ApiError.forbidden('You are not a member of this workspace', 'NOT_MEMBER');
    }

    const { rows } = await pool.query(
      `SELECT * FROM mood_logs
       WHERE user_id = $1 AND workspace_id = $2
       ORDER BY logged_at DESC`,
      [userId, workspaceId]
    );
    return rows;
  },
};
