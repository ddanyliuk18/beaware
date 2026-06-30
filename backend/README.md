# Be Aware — Backend (Sprint 1)

## Запуск

### 1. База даних (Docker)
```bash
# Скопіюй SQL-міграції в папку migrations поруч з docker-compose.yml
mkdir -p migrations
cp src/db/000_init_extensions.sql migrations/
cp src/db/001_create_users.sql migrations/
cp src/db/002_create_sessions.sql migrations/
cp src/db/003_create_workspaces.sql migrations/
cp src/db/003b_add_invite_code.sql migrations/
cp src/db/004_create_workspace_members.sql migrations/
cp src/db/005_create_mood_logs.sql migrations/

docker-compose up -d
```

### 2. Бекенд
```bash
npm install
cp .env.example .env
npm run dev     # http://localhost:3000
```

## API

### Auth
| Метод | URL | Auth | Опис |
|-------|-----|------|------|
| POST | `/api/auth/signup` | — | Реєстрація |
| POST | `/api/auth/login` | — | Логін |
| POST | `/api/auth/logout` | ✓ | Вихід |
| GET  | `/api/auth/me` | ✓ | Поточний юзер |

### Workspaces
| Метод | URL | Auth | Опис |
|-------|-----|------|------|
| POST | `/api/workspaces` | ✓ | Створити workspace |
| POST | `/api/workspaces/join` | ✓ | Приєднатись за invite_code |
| GET  | `/api/workspaces` | ✓ | Мої workspace |
| GET  | `/api/workspaces/:id` | ✓ | Деталі + учасники |

### Moods
| Метод | URL | Auth | Опис |
|-------|-----|------|------|
| POST | `/api/moods` | ✓ | Залогувати настрій |
| GET  | `/api/moods/my/:workspaceId` | ✓ | Мої логи |
| GET  | `/api/moods/workspace/:workspaceId` | ✓ owner/admin | Всі логи команди |

## Авторизація
Після signup/login отримуєш `token` — передавай у заголовку:
```
Authorization: Bearer <token>
```

## Підключення фронтенду
У `app.js` замість TODO:
```js
const API = 'http://localhost:3000/api';

// signup
const res = await fetch(`${API}/auth/signup`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
const { user, token } = await res.json();
localStorage.setItem('token', token); // або зберігай в пам'яті

// workspace create
const res2 = await fetch(`${API}/workspaces`, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`,
  },
  body: JSON.stringify({ name: 'Моя команда' }),
});
```
