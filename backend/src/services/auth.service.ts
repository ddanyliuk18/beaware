import bcrypt from 'bcryptjs';
import { randomBytes, createHash } from 'crypto';
import { pool } from '../db/pool';
import { ApiError } from '../utils/ApiError';
import { PublicUser } from '../types';

const SALT_ROUNDS = 10;
const SESSION_TTL_DAYS = 7;

function hashToken(raw: string): string {
  return createHash('sha256').update(raw).digest('hex');
}
function isEmailValid(e: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); }
function isPasswordStrong(p: string) { return p.length >= 8 && /\d/.test(p); }
function toPublicUser(row: any): PublicUser {
  return { id: row.id, email: row.email, created_at: row.created_at };
}

export const AuthService = {
  async signUp(email: string, password: string) {
    if (!email?.trim() || !password)
      throw ApiError.badRequest('email and password are required', 'MISSING_FIELDS');
    if (!isEmailValid(email))
      throw ApiError.badRequest('Email format is invalid', 'INVALID_EMAIL');
    if (!isPasswordStrong(password))
      throw ApiError.badRequest('Password must be at least 8 characters and contain a number', 'WEAK_PASSWORD');

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email.toLowerCase()]);
    if (existing.rowCount && existing.rowCount > 0)
      throw ApiError.conflict('Email is already registered', 'EMAIL_TAKEN');

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const { rows } = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at',
      [email.toLowerCase().trim(), password_hash]
    );
    const user = toPublicUser(rows[0]);
    const token = await AuthService._createSession(user.id);
    return { user, token };
  },

  async signIn(email: string, password: string) {
    if (!email?.trim() || !password)
      throw ApiError.badRequest('email and password are required', 'MISSING_FIELDS');

    const { rows } = await pool.query(
      'SELECT id, email, password_hash, created_at FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    if (!rows[0] || !(await bcrypt.compare(password, rows[0].password_hash)))
      throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');

    const user = toPublicUser(rows[0]);
    const token = await AuthService._createSession(user.id);
    return { user, token };
  },

  async _createSession(userId: string): Promise<string> {
    const rawToken = randomBytes(32).toString('hex');
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 86_400_000);
    await pool.query(
      'INSERT INTO sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
      [userId, tokenHash, expiresAt]
    );
    return rawToken;
  },

  async validateSession(rawToken: string): Promise<PublicUser> {
    const tokenHash = hashToken(rawToken);
    const { rows } = await pool.query(
      `SELECT u.id, u.email, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = $1 AND s.expires_at > now()`,
      [tokenHash]
    );
    if (!rows[0]) throw ApiError.unauthorized('Invalid or expired session', 'INVALID_TOKEN');
    return toPublicUser(rows[0]);
  },

  async signOut(rawToken: string) {
    const tokenHash = hashToken(rawToken);
    await pool.query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
  },
};
