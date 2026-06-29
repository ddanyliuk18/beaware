# Be Aware — Backend (Sprint 1, без БД)

Бекенд для тікетів **Creating an account** і **Login** з продукт-бекlogу.
Зараз дані юзерів зберігаються **в пам'яті** (масив у `auth.service.ts`) —
тимчасове рішення, щоб не блокуватись на підключенні Postgres.

## Запуск

```bash
npm install
cp .env.example .env   # за потреби зміни JWT_SECRET
npm run dev             # дев-режим з автоперезапуском
```

Сервер піднімається на `http://localhost:3000`.

## Структура проєкту

```
src/
  routes/auth.routes.ts        — маршрути /api/auth/*
  controllers/auth.controller.ts — тонкий шар: req → service → res
  services/auth.service.ts     — бізнес-логіка, валідація, хешування, JWT
  middleware/authenticate.ts   — перевірка Bearer-токена
  middleware/errorHandler.ts   — єдиний формат помилок
  types/auth.types.ts          — інтерфейси User/запитів/відповідей
  utils/ApiError.ts            — кастомні помилки з HTTP-статусами
```

## API

### POST `/api/auth/signup`
Відповідає формі `#form-signup` з `index.html` (поля Fullname, Email, Password).

**Body:**
```json
{ "fullName": "Darynka Test", "email": "darynka@example.com", "password": "qwerty123" }
```

**201 Created:**
```json
{ "user": { "id": "...", "fullName": "...", "email": "...", "createdAt": "..." }, "token": "..." }
```

**Помилки:** `400 MISSING_FIELDS`, `400 INVALID_EMAIL`, `400 WEAK_PASSWORD` (мін. 8 символів + цифра), `409 EMAIL_TAKEN`.

### POST `/api/auth/login`
Відповідає формі `#form-signin`.

**Body:**
```json
{ "email": "darynka@example.com", "password": "qwerty123" }
```

**200 OK:** той самий формат `{ user, token }`.

**Помилки:** `400 MISSING_FIELDS`, `401 INVALID_CREDENTIALS`.

### GET `/api/auth/me`
Захищений роут. Заголовок `Authorization: Bearer <token>`.

**200 OK:** `{ "user": { ... } }`
**Помилки:** `401 NO_TOKEN`, `401 INVALID_TOKEN`.

## Що зробити, коли Валерія підключить БД

Замінити вміст `findUserByEmail` / `usersInMemory.push(...)` у
`src/services/auth.service.ts` на SQL-запити до таблиці `users`.
Сигнатури методів `AuthService.signUp` / `signIn` / `getUserById` лишити
без змін — контролери й роути від цього не залежать.

## Підключення фронтенду

У `app.js`, замість `// TODO: Add backend API call here`, додати fetch:

```js
const res = await fetch('http://localhost:3000/api/auth/signup', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ fullName, email, password }),
});
const data = await res.json();
if (!res.ok) {
  // показати data.error.message у формі
} else {
  localStorage... // ні, зберігати токен краще в пам'яті/cookie, обговорити з фронтом
}
```
