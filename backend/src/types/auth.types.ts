// Базова модель користувача. Поки немає БД — зберігаємо у пам'яті (in-memory),
// але форма однакова з тим, що пізніше піде у Postgres-таблицю `users`.
export interface User {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
}

// Те, що публічно повертаємо клієнту — без passwordHash.
export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  createdAt: Date;
}

export interface SignUpRequestBody {
  fullName: string;
  email: string;
  password: string;
}

export interface SignInRequestBody {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: PublicUser;
  token: string;
}

export interface ApiErrorResponse {
  error: {
    code: string;
    message: string;
  };
}
