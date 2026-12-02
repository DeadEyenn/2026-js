# Frontend

## Backend API

Бэкенд запускается командой `npm start` в каталоге `backend/` и доступен по url http://localhost:5000/

### Доступные запросы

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

Токен после успешного логина сохраняется в `localStorage.token`.

## Запуск фронтенда

Из каталога `frontend/`:

```bash
python3 -m http.server 5500
```

Открыть в браузере: http://localhost:5500/
