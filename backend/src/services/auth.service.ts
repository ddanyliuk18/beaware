import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomUUID } from 'crypto';
import { User, PublicUser, AuthResponse } from '../types/auth.types';
import { ApiError } from '../utils/ApiError';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES_IN = '7d';
const SALT_ROUNDS = 10;

// =========================================================
// IN-MEMORY "БАЗА ДАНИХ" — ТИМЧАСОВЕ РІШЕННЯ
// =========================================================
// Коли Валерія підключить Postgres, цей масив і функції нижче
// (findUserByEmail, saveUser) — це те, що треба замінити на SQL-запити.
// Сигнатури методів AuthService можна лишити без змін: контролер
// і роути від цього не залежать.
const usersInMemory: User[] = [];

function findUserByEmail(email: string): User | undefined {
  return usersInMemory.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function toPublicUser(user: User): PublicUser {
  // Ніколи не повертаємо passwordHash клієнту
  const { passwordHash, ...publicUser } = user;
  return publicUser;
}

function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

// Прості правила валідації паролю — узгодити з фронтом на скрамі,
// зараз orientовно: мінімум 8 символів, хоча б 1 цифра.
function isPasswordStrong(password: string): boolean {
  return password.length >= 8 && /\d/.test(password);
}

function isEmailValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const AuthService = {
  async signUp(fullName: string, email: string, password: string): Promise<AuthResponse> {
    if (!fullName.trim() || !email.trim() || !password) {
      throw ApiError.badRequest('fullName, email and password are required', 'MISSING_FIELDS');
    }

    if (!isEmailValid(email)) {
      throw ApiError.badRequest('Email format is invalid', 'INVALID_EMAIL');
    }

    if (!isPasswordStrong(password)) {
      throw ApiError.badRequest(
        'Password must be at least 8 characters and contain a number',
        'WEAK_PASSWORD'
      );
    }

    if (findUserByEmail(email)) {
      throw ApiError.conflict('Email is already registered', 'EMAIL_TAKEN');
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const newUser: User = {
      id: randomUUID(),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      createdAt: new Date(),
    };

    usersInMemory.push(newUser);

    const token = generateToken(newUser.id);
    return { user: toPublicUser(newUser), token };
  },

  async signIn(email: string, password: string): Promise<AuthResponse> {
    if (!email.trim() || !password) {
      throw ApiError.badRequest('email and password are required', 'MISSING_FIELDS');
    }

    const user = findUserByEmail(email);

    // Свідомо одне й те саме повідомлення для "нема юзера" і "невірний пароль" —
    // щоб не давати зловмиснику підказку, чи існує такий email у системі.
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw ApiError.unauthorized('Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const token = generateToken(user.id);
    return { user: toPublicUser(user), token };
  },

  // Знадобиться middleware'у authenticate для перевірки токена і /me ендпоінту
  getUserById(userId: string): PublicUser | undefined {
    const user = usersInMemory.find((u) => u.id === userId);
    return user ? toPublicUser(user) : undefined;
  },

  verifyToken(token: string): { userId: string } {
    try {
      return jwt.verify(token, JWT_SECRET) as { userId: string };
    } catch {
      throw ApiError.unauthorized('Invalid or expired token', 'INVALID_TOKEN');
    }
  },
};
