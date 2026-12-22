# Frontend

## Backend API

Бэкенд запускается командой `npm start` в каталоге `backend/` и доступен по url http://localhost:5000/

Токен после успешного логина сохраняется в `localStorage.token` и передаётся заголовком `Authentication: Bearer: %token%`.

### Пользователи

* **POST** `/user/register` — регистрация
  * тело: `{ user: string, password: string }`
  * `201`: `{ id: string, user: string }`
  * `409`: `{ message: "User already exists" }`

* **POST** `/user/login` — вход
  * тело: `{ user: string, password: string }`
  * `201`: `{ id: string, user: string, token: string }`
  * `401`: `{ message: "Not authorized" }`

* **POST** `/user/logout` — выход
  * заголовок: `Authentication: Bearer: %token%`
  * тело: `{}`
  * `200`: `{ ok: true }`
  * `401`: `{ message: "Already logged out" }`

* **GET** `/user/current` — текущий пользователь
  * заголовок: `Authentication: Bearer: %token%`
  * `200`: `{ id: string, user: string }`

### Задачи текущего пользователя

Заголовок `Authentication` обязателен. Список принадлежит только вошедшему пользователю.

* **GET** `/task` — список задач
  * `200`: `[{ id, title, done, created_at }, ...]`

* **POST** `/task` — создать задачу
  * тело: `{ title: string }`
  * `201`: `{ id, title, done: false, created_at }`

* **PUT** `/task/:id` — обновить задачу
  * тело: `{ title: string, done: boolean }`

* **DELETE** `/task/:id` — удалить задачу
  * `200`: `{ ok: true }`

## Запуск фронтенда

Из каталога `frontend/`:

```bash
python3 -m http.server 5500
```

Открыть в браузере: http://localhost:5500/
