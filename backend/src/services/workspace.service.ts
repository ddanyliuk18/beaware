import { randomBytes } from 'crypto';
import { pool } from '../db/pool';
import { ApiError } from '../utils/ApiError';
import { Workspace, WorkspaceMember } from '../types';

function generateInviteCode(): string {
  // 8-символьний код, наприклад "a3f9b2c1" — легко передати в чаті
  return randomBytes(4).toString('hex');
}

export const WorkspaceService = {
  async create(userId: string, name: string): Promise<Workspace & { members: WorkspaceMember[] }> {
    if (!name?.trim()) {
      throw ApiError.badRequest('Workspace name is required', 'MISSING_NAME');
    }

    const invite_code = generateInviteCode();

    // Починаємо транзакцію: workspace + запис owner у workspace_members — разом або нічого
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      const { rows: wsRows } = await client.query(
        `INSERT INTO workspaces (name, owner_id, invite_code)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name.trim(), userId, invite_code]
      );
      const workspace = wsRows[0] as Workspace;

      await client.query(
        `INSERT INTO workspace_members (workspace_id, user_id, role)
         VALUES ($1, $2, 'owner')`,
        [workspace.id, userId]
      );

      await client.query('COMMIT');

      const { rows: members } = await client.query(
        'SELECT * FROM workspace_members WHERE workspace_id = $1',
        [workspace.id]
      );

      return { ...workspace, members };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  },

  async join(userId: string, invite_code: string): Promise<Workspace> {
    if (!invite_code?.trim()) {
      throw ApiError.badRequest('Invite code is required', 'MISSING_INVITE_CODE');
    }

    const { rows: wsRows } = await pool.query(
      'SELECT * FROM workspaces WHERE invite_code = $1',
      [invite_code.trim().toLowerCase()]
    );

    if (!wsRows[0]) {
      throw ApiError.notFound('Invalid invite code', 'INVALID_INVITE_CODE');
    }

    const workspace = wsRows[0] as Workspace;

    // Перевіряємо чи юзер вже є членом
    const { rows: existing } = await pool.query(
      'SELECT 1 FROM workspace_members WHERE workspace_id = $1 AND user_id = $2',
      [workspace.id, userId]
    );
    if (existing.length > 0) {
      throw ApiError.conflict('You are already a member of this workspace', 'ALREADY_MEMBER');
    }

    await pool.query(
      `INSERT INTO workspace_members (workspace_id, user_id, role)
       VALUES ($1, $2, 'member')`,
      [workspace.id, userId]
    );

    return workspace;
  },

  async listForUser(userId: string): Promise<(Workspace & { role: string })[]> {
    const { rows } = await pool.query(
      `SELECT w.*, wm.role
       FROM workspaces w
       JOIN workspace_members wm ON wm.workspace_id = w.id
       WHERE wm.user_id = $1
       ORDER BY w.created_at DESC`,
      [userId]
    );
    return rows;
  },

  async getById(workspaceId: string, userId: string): Promise<Workspace & { role: string; members: any[] }> {
    // Перевіряємо, що юзер є членом
    const { rows: memberRows } = await pool.query(
      `SELECT w.*, wm.role
       FROM workspaces w
       JOIN workspace_members wm ON wm.workspace_id = w.id
       WHERE w.id = $1 AND wm.user_id = $2`,
      [workspaceId, userId]
    );
    if (!memberRows[0]) {
      throw ApiError.forbidden('You are not a member of this workspace', 'NOT_MEMBER');
    }

    // Дістаємо список учасників (для сторінки менеджера)
    const { rows: members } = await pool.query(
      `SELECT wm.user_id, wm.role, wm.joined_at, u.email
       FROM workspace_members wm
       JOIN users u ON u.id = wm.user_id
       WHERE wm.workspace_id = $1`,
      [workspaceId]
    );

    return { ...memberRows[0], members };
  },
};
